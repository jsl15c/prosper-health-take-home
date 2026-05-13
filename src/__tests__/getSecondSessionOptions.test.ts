import { type AssessmentSessionSlot, type AvailableSlot, getSecondSessionOptions } from "@utils/slot";
import { makeSlot } from "@utils/test-utils";

function makeSession(date: string, candidateClinicianIds: string[], length = 90): AssessmentSessionSlot {
	return { date, length, candidateClinicianIds };
}

describe("getSecondSessionOptions", () => {
	it("returns slots within 7 days from the chosen clinician", () => {
		const first = makeSession("2024-08-19T12:00:00.000Z", ["clinician-A"]);
		const bookable: AvailableSlot[] = [
			makeSlot("b", "2024-08-20T12:00:00.000Z", 90, "clinician-A"),
			makeSlot("c", "2024-08-26T12:00:00.000Z", 90, "clinician-A"),
		];
		const result = getSecondSessionOptions(first, new Map([["clinician-A", bookable]]));
		expect(result.map((s) => s.date)).toEqual([
			"2024-08-20T12:00:00.000Z",
			"2024-08-26T12:00:00.000Z",
		]);
		expect(result[0].candidateClinicianIds).toEqual(["clinician-A"]);
	});

	it("excludes same-day slots", () => {
		const first = makeSession("2024-08-19T12:00:00.000Z", ["clinician-A"]);
		const bookable: AvailableSlot[] = [
			makeSlot("b", "2024-08-19T15:00:00.000Z", 90, "clinician-A"),
		];
		expect(getSecondSessionOptions(first, new Map([["clinician-A", bookable]]))).toEqual([]);
	});

	it("excludes slots more than 7 days apart", () => {
		const first = makeSession("2024-08-19T12:00:00.000Z", ["clinician-A"]);
		const bookable: AvailableSlot[] = [
			makeSlot("b", "2024-08-27T12:00:00.000Z", 90, "clinician-A"),
		];
		expect(getSecondSessionOptions(first, new Map([["clinician-A", bookable]]))).toEqual([]);
	});

	it("includes slots exactly 7 days apart", () => {
		const first = makeSession("2024-08-19T12:00:00.000Z", ["clinician-A"]);
		const bookable: AvailableSlot[] = [
			makeSlot("b", "2024-08-26T12:00:00.000Z", 90, "clinician-A"),
		];
		const result = getSecondSessionOptions(first, new Map([["clinician-A", bookable]]));
		expect(result.map((s) => s.date)).toEqual(["2024-08-26T12:00:00.000Z"]);
	});

	it("unions session 2 options across multiple candidate clinicians", () => {
		// Both clinicians can fulfill session 1 (Aug 19 12:00). For session 2 they have different availability.
		const first = makeSession("2024-08-19T12:00:00.000Z", ["clinician-A", "clinician-B"]);
		const perClinician = new Map<string, AvailableSlot[]>([
			["clinician-A", [makeSlot("a2", "2024-08-21T12:00:00.000Z", 90, "clinician-A")]],
			["clinician-B", [makeSlot("b2", "2024-08-22T12:00:00.000Z", 90, "clinician-B")]],
		]);
		const result = getSecondSessionOptions(first, perClinician);
		expect(result.map((s) => s.date)).toEqual([
			"2024-08-21T12:00:00.000Z",
			"2024-08-22T12:00:00.000Z",
		]);
	});

	it("deduplicates session 2 options when multiple candidates can fulfill the same time", () => {
		const first = makeSession("2024-08-19T12:00:00.000Z", ["clinician-A", "clinician-B"]);
		const perClinician = new Map<string, AvailableSlot[]>([
			["clinician-A", [makeSlot("a2", "2024-08-21T12:00:00.000Z", 90, "clinician-A")]],
			["clinician-B", [makeSlot("b2", "2024-08-21T12:00:00.000Z", 90, "clinician-B")]],
		]);
		const result = getSecondSessionOptions(first, perClinician);
		expect(result).toHaveLength(1);
		expect(result[0].date).toBe("2024-08-21T12:00:00.000Z");
		expect(new Set(result[0].candidateClinicianIds)).toEqual(new Set(["clinician-A", "clinician-B"]));
	});

	it("returns empty when no candidate clinician has bookable slots", () => {
		const first = makeSession("2024-08-19T12:00:00.000Z", ["clinician-A"]);
		expect(getSecondSessionOptions(first, new Map())).toEqual([]);
	});
});
