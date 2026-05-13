import { getMaxAppointmentSlots } from "@utils/slot";
import { makeSlot } from "@utils/test-utils";

describe("getMaxAppointmentSlots", () => {
	it("returns an empty array for no slots", () => {
		expect(getMaxAppointmentSlots([])).toEqual([]);
	});

	it("returns the single slot when given one", () => {
		const a = makeSlot("a", "2024-01-01T12:00:00.000Z", 90);
		expect(getMaxAppointmentSlots([a])).toEqual([a]);
	});

	it("matches the README task-2 example (90-min slots every 15 min from 12:00 to 13:30)", () => {
		const slots = [
			makeSlot("a", "2024-08-19T12:00:00.000Z", 90),
			makeSlot("b", "2024-08-19T12:15:00.000Z", 90),
			makeSlot("c", "2024-08-19T12:30:00.000Z", 90),
			makeSlot("d", "2024-08-19T12:45:00.000Z", 90),
			makeSlot("e", "2024-08-19T13:00:00.000Z", 90),
			makeSlot("f", "2024-08-19T13:15:00.000Z", 90),
			makeSlot("g", "2024-08-19T13:30:00.000Z", 90),
		];
		expect(getMaxAppointmentSlots(slots).map((s) => s.date)).toEqual([
			"2024-08-19T12:00:00.000Z",
			"2024-08-19T13:30:00.000Z",
		]);
	});

	it("keeps all slots when none overlap", () => {
		const slots = [
			makeSlot("a", "2024-01-01T12:00:00.000Z", 60),
			makeSlot("b", "2024-01-01T13:00:00.000Z", 60),
			makeSlot("c", "2024-01-01T14:00:00.000Z", 60),
		];
		expect(getMaxAppointmentSlots(slots)).toHaveLength(3);
	});

	it("treats adjacent slots as non-overlapping", () => {
		const slots = [
			makeSlot("a", "2024-01-01T12:00:00.000Z", 60),
			makeSlot("b", "2024-01-01T13:00:00.000Z", 60),
		];
		expect(getMaxAppointmentSlots(slots)).toHaveLength(2);
	});

	it("handles unsorted input", () => {
		const a = makeSlot("a", "2024-01-01T12:00:00.000Z", 60);
		const b = makeSlot("b", "2024-01-01T13:00:00.000Z", 60);
		const c = makeSlot("c", "2024-01-01T14:00:00.000Z", 60);
		expect(getMaxAppointmentSlots([c, a, b])).toEqual([a, b, c]);
	});

	it("maximizes count across multiple overlapping clusters", () => {
		const slots = [
			makeSlot("a", "2024-01-01T12:00:00.000Z", 90),
			makeSlot("b", "2024-01-01T12:15:00.000Z", 90),
			makeSlot("c", "2024-01-02T12:00:00.000Z", 90),
			makeSlot("d", "2024-01-02T12:30:00.000Z", 90),
		];
		const result = getMaxAppointmentSlots(slots);
		expect(result).toHaveLength(2);
		expect(result.map((s) => s.date)).toEqual([
			"2024-01-01T12:00:00.000Z",
			"2024-01-02T12:00:00.000Z",
		]);
	});
});
