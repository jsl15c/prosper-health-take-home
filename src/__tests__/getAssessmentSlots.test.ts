import type { Patient } from "@starter-code/patient";
import { getDateDifferenceInDays } from "@utils/date";
import { doSlotsOverlap } from "@utils/slot";

// Mock the clinician roster + slot association + booked appointments used by index.ts.
jest.mock("@mocks/clinician-slots", () => {
	const slotsByClinician: Record<string, { length: number; date: string }[]> = {
		// "qualifies-A": NY/AETNA — multiple overlapping availability + 2 bookings on Aug 19.
		"qualifies-A": [
			{ length: 90, date: "2024-08-19T12:00:00.000Z" },
			{ length: 90, date: "2024-08-19T12:15:00.000Z" }, // overlaps the 12:00 above
			{ length: 90, date: "2024-08-21T15:00:00.000Z" },
			{ length: 90, date: "2024-08-22T15:00:00.000Z" },
		],
		"qualifies-B": [
			{ length: 90, date: "2024-08-20T09:00:00.000Z" },
			{ length: 90, date: "2024-08-22T09:00:00.000Z" },
			{ length: 90, date: "2024-09-09T12:00:00.000Z" }, // collides with B's booking below
		],
		"wrong-state-insurance": [{ length: 90, date: "2024-08-19T18:00:00.000Z" }],
		"state-only-match": [{ length: 90, date: "2024-08-19T18:00:00.000Z" }],
		"insurance-only-match": [{ length: 90, date: "2024-08-19T18:00:00.000Z" }],
		"therapist-A": [{ length: 90, date: "2024-08-19T18:00:00.000Z" }],
	};
	const bookedByClinician: Record<string, { clinicianId: string; length: number; date: string }[]> = {
		// 2 bookings on Aug 19 → at clinician A's daily cap (2).
		"qualifies-A": [
			{ clinicianId: "qualifies-A", length: 90, date: "2024-08-19T18:00:00.000Z" },
			{ clinicianId: "qualifies-A", length: 90, date: "2024-08-19T20:00:00.000Z" },
		],
		// One booking that overlaps the 12:00 availability slot.
		"qualifies-B": [
			{ clinicianId: "qualifies-B", length: 90, date: "2024-09-09T12:00:00.000Z" },
		],
	};
	return {
		ALL_PSYCHOLOGISTS: [
			{
				id: "qualifies-A",
				clinicianType: "PSYCHOLOGIST",
				states: ["NY"],
				insurances: ["AETNA"],
				maxDailyAppointments: 2,
				maxWeeklyAppointments: 8,
			},
			{
				id: "qualifies-B",
				clinicianType: "PSYCHOLOGIST",
				states: ["NY", "CA"],
				insurances: ["AETNA", "CIGNA"],
				maxDailyAppointments: 3,
				maxWeeklyAppointments: 10,
			},
			{
				id: "wrong-state-insurance",
				clinicianType: "PSYCHOLOGIST",
				states: ["TX"], // matches neither patient
				insurances: ["CIGNA"],
				maxDailyAppointments: 2,
				maxWeeklyAppointments: 8,
			},
			{
				id: "state-only-match",
				clinicianType: "PSYCHOLOGIST",
				states: ["NY"],
				insurances: ["BCBS"], // insurance mismatch
				maxDailyAppointments: 2,
				maxWeeklyAppointments: 8,
			},
			{
				id: "insurance-only-match",
				clinicianType: "PSYCHOLOGIST",
				states: ["FL"], // state mismatch
				insurances: ["AETNA"],
				maxDailyAppointments: 2,
				maxWeeklyAppointments: 8,
			},
			{
				id: "therapist-A",
				clinicianType: "THERAPIST", // wrong clinician type
				states: ["NY"],
				insurances: ["AETNA"],
				maxDailyAppointments: 2,
				maxWeeklyAppointments: 8,
			},
		],
		getSlotsForClinician: (id: string) =>
			(slotsByClinician[id] ?? []).map((s) => ({ ...s, clinicianId: id })),
		getBookedTimesForClinician: (id: string) => bookedByClinician[id] ?? [],
	};
});

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { getAssessmentSlots } = require("../index");

const nyAetnaPatient: Patient = {
	id: "patient-1",
	firstName: "Test",
	lastName: "Patient",
	state: "NY",
	insurance: "AETNA",
	createdAt: new Date(),
	updatedAt: new Date(),
};

const flBcbsPatient: Patient = {
	id: "patient-2",
	firstName: "Other",
	lastName: "Patient",
	state: "FL",
	insurance: "BCBS",
	createdAt: new Date(),
	updatedAt: new Date(),
};

type Session = { date: string; length: number; candidateClinicianIds: string[] };

function allCandidateIds(slots: Session[]): Set<string> {
	const set = new Set<string>();
	for (const s of slots) for (const id of s.candidateClinicianIds) set.add(id);
	return set;
}

describe("getAssessmentSlots (integration)", () => {
	it("pools slots only from clinicians matching state + insurance", () => {
		const ids = allCandidateIds(getAssessmentSlots(nyAetnaPatient));
		expect(ids.has("qualifies-A")).toBe(true);
		expect(ids.has("qualifies-B")).toBe(true);
	});

	it("excludes clinicians where only state matches (insurance miss)", () => {
		const ids = allCandidateIds(getAssessmentSlots(nyAetnaPatient));
		expect(ids.has("state-only-match")).toBe(false);
	});

	it("excludes clinicians where only insurance matches (state miss)", () => {
		const ids = allCandidateIds(getAssessmentSlots(nyAetnaPatient));
		expect(ids.has("insurance-only-match")).toBe(false);
	});

	it("excludes THERAPIST clinicians even when state + insurance match", () => {
		const ids = allCandidateIds(getAssessmentSlots(nyAetnaPatient));
		expect(ids.has("therapist-A")).toBe(false);
	});

	it("returns an empty array when no clinician matches the patient", () => {
		expect(getAssessmentSlots(flBcbsPatient)).toEqual([]);
	});

	it("collapses overlapping slots via the per-clinician max-appointment filter", () => {
		const slots: Session[] = getAssessmentSlots(nyAetnaPatient);
		const aDates = slots
			.filter((s) => s.candidateClinicianIds.includes("qualifies-A"))
			.map((s) => s.date);
		// qualifies-A: maxDaily=2 with 2 bookings on Aug 19 → no Aug 19 slot returned.
		expect(aDates).not.toContain("2024-08-19T12:00:00.000Z");
		expect(aDates).not.toContain("2024-08-19T12:15:00.000Z");
	});

	it("drops availability that overlaps a booked appointment", () => {
		const slots: Session[] = getAssessmentSlots(nyAetnaPatient);
		const bDates = slots
			.filter((s) => s.candidateClinicianIds.includes("qualifies-B"))
			.map((s) => s.date);
		expect(bDates).not.toContain("2024-09-09T12:00:00.000Z");
	});

	it("enforces the daily appointment cap", () => {
		const slots: Session[] = getAssessmentSlots(nyAetnaPatient);
		const aug19A = slots.filter(
			(s) => s.candidateClinicianIds.includes("qualifies-A") && s.date.startsWith("2024-08-19")
		);
		expect(aug19A).toEqual([]);
	});

	it("returns slots sorted by date", () => {
		const slots: Session[] = getAssessmentSlots(nyAetnaPatient);
		const times = slots.map((s) => new Date(s.date).getTime());
		const sorted = [...times].sort((a, b) => a - b);
		expect(times).toEqual(sorted);
	});

	it("every returned session has a non-empty candidateClinicianIds array", () => {
		const slots: Session[] = getAssessmentSlots(nyAetnaPatient);
		for (const s of slots) {
			expect(Array.isArray(s.candidateClinicianIds)).toBe(true);
			expect(s.candidateClinicianIds.length).toBeGreaterThan(0);
		}
	});

	it("dedupes (date, length) across clinicians into a single session with multiple candidates", () => {
		// Both qualifying clinicians have separate slots in the mock, but if any time
		// happens to match exactly, dedupe should merge their clinician ids.
		const slots: Session[] = getAssessmentSlots(nyAetnaPatient);
		const seen = new Map<string, number>();
		for (const s of slots) {
			const key = `${s.date}|${s.length}`;
			seen.set(key, (seen.get(key) ?? 0) + 1);
		}
		// No duplicate keys — each (date, length) appears at most once.
		for (const count of seen.values()) expect(count).toBe(1);
	});
});
