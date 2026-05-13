import { dedupeByTime } from "@utils/slot";
import { makeSlot } from "@utils/test-utils";

describe("dedupeByTime", () => {
	it("returns an empty array for no slots", () => {
		expect(dedupeByTime([])).toEqual([]);
	});

	it("converts a single slot into one session with one candidate", () => {
		const a = makeSlot("a", "2024-08-19T12:00:00.000Z", 90, "clinician-A");
		expect(dedupeByTime([a])).toEqual([
			{
				date: "2024-08-19T12:00:00.000Z",
				length: 90,
				candidateClinicianIds: ["clinician-A"],
			},
		]);
	});

	it("merges identical (date, length) slots from different clinicians into one session", () => {
		const slots = [
			makeSlot("a", "2024-08-19T12:00:00.000Z", 90, "clinician-A"),
			makeSlot("b", "2024-08-19T12:00:00.000Z", 90, "clinician-B"),
		];
		const result = dedupeByTime(slots);
		expect(result).toHaveLength(1);
		expect(new Set(result[0].candidateClinicianIds)).toEqual(
			new Set(["clinician-A", "clinician-B"])
		);
	});

	it("keeps slots separate when length differs even if date matches", () => {
		const slots = [
			makeSlot("a", "2024-08-19T12:00:00.000Z", 60, "clinician-A"),
			makeSlot("b", "2024-08-19T12:00:00.000Z", 90, "clinician-A"),
		];
		expect(dedupeByTime(slots)).toHaveLength(2);
	});

	it("does not double-count when the same clinician appears twice with the same time", () => {
		const slots = [
			makeSlot("a", "2024-08-19T12:00:00.000Z", 90, "clinician-A"),
			makeSlot("a-dup", "2024-08-19T12:00:00.000Z", 90, "clinician-A"),
		];
		const result = dedupeByTime(slots);
		expect(result[0].candidateClinicianIds).toEqual(["clinician-A"]);
	});

	it("returns results sorted by date ascending", () => {
		const slots = [
			makeSlot("c", "2024-08-22T12:00:00.000Z", 90, "clinician-A"),
			makeSlot("a", "2024-08-19T12:00:00.000Z", 90, "clinician-A"),
			makeSlot("b", "2024-08-20T12:00:00.000Z", 90, "clinician-A"),
		];
		expect(dedupeByTime(slots).map((s) => s.date)).toEqual([
			"2024-08-19T12:00:00.000Z",
			"2024-08-20T12:00:00.000Z",
			"2024-08-22T12:00:00.000Z",
		]);
	});
});
