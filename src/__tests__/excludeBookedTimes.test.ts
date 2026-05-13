import { excludeBookedTimes } from "@utils/slot";
import { makeSlot } from "@utils/test-utils";

describe("excludeBookedTimes", () => {
	it("returns availability unchanged when nothing is booked", () => {
		const a = makeSlot("a", "2024-08-19T12:00:00.000Z", 90);
		const b = makeSlot("b", "2024-08-19T13:30:00.000Z", 90);
		expect(excludeBookedTimes([a, b], [])).toEqual([a, b]);
	});

	it("removes availability that overlaps a booked appointment", () => {
		const slots = [
			makeSlot("a", "2024-08-19T12:00:00.000Z", 90), // overlaps booked
			makeSlot("b", "2024-08-19T12:15:00.000Z", 90), // overlaps booked
			makeSlot("c", "2024-08-19T13:30:00.000Z", 90), // adjacent, OK
		];
		const booked = [makeSlot("booked", "2024-08-19T12:00:00.000Z", 90)];
		const result = excludeBookedTimes(slots, booked);
		expect(result.map((s) => s.date)).toEqual(["2024-08-19T13:30:00.000Z"]);
	});

	it("filters against multiple booked appointments", () => {
		const slots = [
			makeSlot("a", "2024-08-19T12:00:00.000Z", 90),
			makeSlot("b", "2024-08-19T14:00:00.000Z", 90),
			makeSlot("c", "2024-08-19T16:00:00.000Z", 90),
		];
		const booked = [
			makeSlot("b1", "2024-08-19T12:00:00.000Z", 90),
			makeSlot("b2", "2024-08-19T14:00:00.000Z", 90),
		];
		expect(excludeBookedTimes(slots, booked)).toEqual([slots[2]]);
	});

	it("returns an empty array when availability is empty", () => {
		expect(excludeBookedTimes([], [makeSlot("b", "2024-08-19T12:00:00.000Z", 90)])).toEqual([]);
	});
});
