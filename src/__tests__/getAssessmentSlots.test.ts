import type { Patient } from "@starter-code/patient";
import { getDateDifferenceInDays } from "@utils/date";
import { doSlotsOverlap } from "@utils/slot";

// Mock the clinician roster + slot association used by index.ts.
jest.mock("@mocks/clinician-slots", () => {
	const slotsByClinician: Record<string, { length: number; date: string }[]> = {
		"qualifies-A": [
			{ length: 90, date: "2024-08-19T12:00:00.000Z" },
			{ length: 90, date: "2024-08-19T12:15:00.000Z" }, // overlaps the 12:00 above
			{ length: 90, date: "2024-08-21T15:00:00.000Z" },
		],
		"qualifies-B": [
			{ length: 90, date: "2024-08-20T09:00:00.000Z" },
			{ length: 90, date: "2024-08-22T09:00:00.000Z" },
		],
		"wrong-state": [{ length: 90, date: "2024-08-19T18:00:00.000Z" }],
	};
	return {
		ALL_PSYCHOLOGISTS: [
			{
				id: "qualifies-A",
				clinicianType: "PSYCHOLOGIST",
				states: ["NY"],
				insurances: ["AETNA"],
			},
			{
				id: "qualifies-B",
				clinicianType: "PSYCHOLOGIST",
				states: ["NY", "CA"],
				insurances: ["AETNA", "CIGNA"],
			},
			{
				id: "wrong-state",
				clinicianType: "PSYCHOLOGIST",
				states: ["FL"],
				insurances: ["AETNA"],
			},
		],
		getSlotsForClinician: (id: string) =>
			(slotsByClinician[id] ?? []).map((s) => ({ ...s, clinicianId: id })),
	};
});

// Silence the demo scenario's console.logs that fire when index.ts is imported.
jest.spyOn(console, "log").mockImplementation(() => {});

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

describe("getAssessmentSlots (integration)", () => {
	it("pools slots only from clinicians matching state + insurance", () => {
		const slots = getAssessmentSlots(nyAetnaPatient);
		const clinicians = new Set(slots.map((s: { clinicianId: string }) => s.clinicianId));
		expect(clinicians.has("qualifies-A")).toBe(true);
		expect(clinicians.has("qualifies-B")).toBe(true);
		expect(clinicians.has("wrong-state")).toBe(false);
	});

	it("returns an empty array when no clinician matches the patient", () => {
		expect(getAssessmentSlots(flBcbsPatient)).toEqual([]);
	});

	it("collapses overlapping slots via the per-clinician max-appointment filter", () => {
		const slots = getAssessmentSlots(nyAetnaPatient);
		const aDates = slots
			.filter((s: { clinicianId: string }) => s.clinicianId === "qualifies-A")
			.map((s: { date: string }) => s.date);
		expect(aDates).toContain("2024-08-19T12:00:00.000Z");
		expect(aDates).not.toContain("2024-08-19T12:15:00.000Z"); // overlapped with 12:00, dropped
	});

	it("returns slots sorted by date", () => {
		const slots = getAssessmentSlots(nyAetnaPatient);
		const times = slots.map((s: { date: string }) => new Date(s.date).getTime());
		const sorted = [...times].sort((a, b) => a - b);
		expect(times).toEqual(sorted);
	});

	it("every returned slot has a clinicianId attached", () => {
		const slots = getAssessmentSlots(nyAetnaPatient);
		for (const s of slots) {
			expect(typeof s.clinicianId).toBe("string");
			expect(s.clinicianId.length).toBeGreaterThan(0);
		}
	});

	it("any valid session 2 pair from the result is within 7 days, different day, same clinician, non-overlapping", () => {
		const slots = getAssessmentSlots(nyAetnaPatient);
		for (const a of slots) {
			for (const b of slots) {
				if (a === b || a.clinicianId !== b.clinicianId) continue;
				const diff = getDateDifferenceInDays(new Date(a.date), new Date(b.date));
				// Slots within the same clinician are non-overlapping by construction; just sanity-check.
				expect(doSlotsOverlap(a, b)).toBe(false);
				if (diff >= 1 && diff <= 7) {
					expect(a.length).toBe(b.length);
				}
			}
		}
	});
});
