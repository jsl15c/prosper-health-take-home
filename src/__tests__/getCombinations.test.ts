import { getCombinations } from "@utils/slot";
import { daysFromNow, makeSlot } from "@utils/test-utils";

describe("getCombinations", () => {
	it("returns empty array for empty input", () => {
		expect(getCombinations([])).toEqual([]);
	});

	it("returns empty array for a single slot", () => {
		expect(getCombinations([makeSlot("a", daysFromNow(0), 60)])).toEqual([]);
	});

	it("pairs slots within 7 days with the same length", () => {
		const a = makeSlot("a", daysFromNow(0), 60);
		const b = makeSlot("b", daysFromNow(5), 60);
		expect(getCombinations([a, b])).toEqual([[a, b]]);
	});

	it("pairs slots exactly 7 days apart", () => {
		const a = makeSlot("a", daysFromNow(0), 60);
		const b = makeSlot("b", daysFromNow(7), 60);
		expect(getCombinations([a, b])).toEqual([[a, b]]);
	});

	it("excludes slots more than 7 days apart", () => {
		const a = makeSlot("a", daysFromNow(0), 60);
		const b = makeSlot("b", daysFromNow(8), 60);
		expect(getCombinations([a, b])).toEqual([]);
	});

	it("excludes same-day pairs (assessment sessions must be on different days)", () => {
		const a = makeSlot("a", "2024-08-19T12:00:00.000Z", 90);
		const b = makeSlot("b", "2024-08-19T15:00:00.000Z", 90);
		expect(getCombinations([a, b])).toEqual([]);
	});

	it("includes pairs exactly 7 calendar days apart even with later time-of-day", () => {
		// 21 12:00 → 28 12:15 is 7 calendar days; old Math.ceil bug rounded this to 8 and dropped it.
		const a = makeSlot("a", "2024-08-21T12:00:00.000Z", 90);
		const b = makeSlot("b", "2024-08-28T12:15:00.000Z", 90);
		expect(getCombinations([a, b])).toEqual([[a, b]]);
	});

	it("does not produce self-pairs or duplicate pairs", () => {
		const a = makeSlot("a", daysFromNow(0), 60);
		const b = makeSlot("b", daysFromNow(3), 60);
		const result = getCombinations([a, b]);
		expect(result).toHaveLength(1);
		expect(result[0]).toEqual([a, b]);
	});

	it("handles unsorted input correctly", () => {
		const a = makeSlot("a", daysFromNow(0), 60);
		const b = makeSlot("b", daysFromNow(5), 60);
		expect(getCombinations([b, a])).toEqual([[a, b]]);
	});

	it("returns all valid pairs from multiple slots", () => {
		const a = makeSlot("a", daysFromNow(0), 60);
		const b = makeSlot("b", daysFromNow(3), 60);
		const c = makeSlot("c", daysFromNow(6), 60);
		expect(getCombinations([a, b, c])).toEqual([
			[a, b],
			[a, c],
			[b, c],
		]);
	});

	it("excludes pairs where one slot is out of the 7-day window", () => {
		const a = makeSlot("a", daysFromNow(0), 60);
		const b = makeSlot("b", daysFromNow(5), 60);
		const c = makeSlot("c", daysFromNow(10), 60);
		expect(getCombinations([a, b, c])).toEqual([
			[a, b],
			[b, c],
		]);
	});
});
