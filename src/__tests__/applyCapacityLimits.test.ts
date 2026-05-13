import { applyCapacityLimits } from "@utils/slot";
import { makeSlot } from "@utils/test-utils";

describe("applyCapacityLimits", () => {
	it("returns availability unchanged when no bookings exist", () => {
		const a = makeSlot("a", "2024-08-19T12:00:00.000Z", 90);
		const b = makeSlot("b", "2024-08-20T12:00:00.000Z", 90);
		expect(applyCapacityLimits([a, b], [], 2, 8)).toEqual([a, b]);
	});

	it("drops slots on a day already at maxDailyAppointments", () => {
		const slots = [
			makeSlot("a", "2024-08-19T12:00:00.000Z", 90),
			makeSlot("b", "2024-08-19T14:00:00.000Z", 90),
			makeSlot("c", "2024-08-20T12:00:00.000Z", 90),
		];
		const booked = [
			makeSlot("b1", "2024-08-19T09:00:00.000Z", 90),
			makeSlot("b2", "2024-08-19T11:00:00.000Z", 90),
		]; // 2 bookings on Aug 19, cap=2 → no more Aug 19 slots
		const result = applyCapacityLimits(slots, booked, 2, 8);
		expect(result.map((s) => s.date)).toEqual(["2024-08-20T12:00:00.000Z"]);
	});

	it("drops slots in a week already at maxWeeklyAppointments", () => {
		// Aug 19 (Mon) through Aug 25 (Sun) = one ISO week
		const booked = [
			makeSlot("b1", "2024-08-19T09:00:00.000Z", 90),
			makeSlot("b2", "2024-08-20T09:00:00.000Z", 90),
			makeSlot("b3", "2024-08-21T09:00:00.000Z", 90),
		];
		const slots = [
			makeSlot("a", "2024-08-22T12:00:00.000Z", 90), // same week → blocked
			makeSlot("b", "2024-08-26T12:00:00.000Z", 90), // next week → OK
		];
		const result = applyCapacityLimits(slots, booked, 5, 3);
		expect(result.map((s) => s.date)).toEqual(["2024-08-26T12:00:00.000Z"]);
	});

	it("keeps slots when both caps still have headroom", () => {
		const slots = [makeSlot("a", "2024-08-22T12:00:00.000Z", 90)];
		const booked = [makeSlot("b1", "2024-08-19T09:00:00.000Z", 90)];
		expect(applyCapacityLimits(slots, booked, 2, 8)).toEqual(slots);
	});
});
