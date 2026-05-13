import { doSlotsOverlap } from "@utils/slot";
import { makeSlot } from "@utils/test-utils";

describe("doSlotsOverlap", () => {
	it("returns true for identical slots", () => {
		const a = makeSlot("a", "2024-01-01T12:00:00.000Z", 60);
		const b = makeSlot("b", "2024-01-01T12:00:00.000Z", 60);
		expect(doSlotsOverlap(a, b)).toBe(true);
	});

	it("returns true for partially overlapping slots", () => {
		const a = makeSlot("a", "2024-01-01T12:00:00.000Z", 60); // 12:00–13:00
		const b = makeSlot("b", "2024-01-01T12:30:00.000Z", 60); // 12:30–13:30
		expect(doSlotsOverlap(a, b)).toBe(true);
	});

	it("returns true when one slot fully contains another", () => {
		const a = makeSlot("a", "2024-01-01T12:00:00.000Z", 120); // 12:00–14:00
		const b = makeSlot("b", "2024-01-01T12:30:00.000Z", 30); // 12:30–13:00
		expect(doSlotsOverlap(a, b)).toBe(true);
	});

	it("returns true for 90-min slots starting 15 min apart", () => {
		const a = makeSlot("a", "2024-01-01T12:00:00.000Z", 90); // 12:00–13:30
		const b = makeSlot("b", "2024-01-01T12:15:00.000Z", 90); // 12:15–13:45
		expect(doSlotsOverlap(a, b)).toBe(true);
	});

	it("returns false for adjacent slots", () => {
		const a = makeSlot("a", "2024-01-01T12:00:00.000Z", 60); // 12:00–13:00
		const b = makeSlot("b", "2024-01-01T13:00:00.000Z", 60); // 13:00–14:00
		expect(doSlotsOverlap(a, b)).toBe(false);
	});

	it("returns false for slots on different days", () => {
		const a = makeSlot("a", "2024-01-01T12:00:00.000Z", 60);
		const b = makeSlot("b", "2024-01-02T12:00:00.000Z", 60);
		expect(doSlotsOverlap(a, b)).toBe(false);
	});

	it("is commutative", () => {
		const a = makeSlot("a", "2024-01-01T12:00:00.000Z", 60);
		const b = makeSlot("b", "2024-01-01T12:30:00.000Z", 60);
		expect(doSlotsOverlap(a, b)).toBe(doSlotsOverlap(b, a));
	});
});
