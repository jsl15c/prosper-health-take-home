import { doSlotsOverlap } from "@utils/slot";
import { getDateDifferenceInDays } from "@utils/date";

// Use the README's 6-slot example associated with a fake clinician id.
jest.mock("@mocks/clinician-slots", () => ({
	PSYCHOLOGIST_A_ID: "test-clinician-id",
	getSlotsForClinician: (id: string) =>
		id === "test-clinician-id"
			? [
					{ length: 90, date: "2024-08-19T12:00:00.000Z" },
					{ length: 90, date: "2024-08-19T12:15:00.000Z" },
					{ length: 90, date: "2024-08-21T12:00:00.000Z" },
					{ length: 90, date: "2024-08-21T15:00:00.000Z" },
					{ length: 90, date: "2024-08-22T15:00:00.000Z" },
					{ length: 90, date: "2024-08-28T12:15:00.000Z" },
				]
			: [],
}));

// Silence the demo scenario's console.logs that fire when index.ts is imported.
jest.spyOn(console, "log").mockImplementation(() => {});

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { getAssessmentSlots } = require("../index");

describe("getAssessmentSlots (integration)", () => {
	it("returns an empty array when the clinician has no slots", () => {
		expect(getAssessmentSlots("unknown-clinician-id")).toEqual([]);
	});

	it("produces pairs that all satisfy the assessment constraints", () => {
		const pairs = getAssessmentSlots("test-clinician-id");
		expect(pairs.length).toBeGreaterThan(0);
		for (const [a, b] of pairs) {
			expect(a.length).toBe(b.length); // same length
			expect(a.length).toBe(90); // both 90-min
			const diff = getDateDifferenceInDays(new Date(a.date), new Date(b.date));
			expect(diff).toBeGreaterThanOrEqual(1); // different calendar days
			expect(diff).toBeLessThanOrEqual(7); // within 7 days
			expect(doSlotsOverlap(a, b)).toBe(false); // simultaneously bookable
		}
	});

	it("collapses the overlapping 12:00/12:15 slots via the max-appointment filter", () => {
		const pairs = getAssessmentSlots("test-clinician-id");
		const allDates = new Set(pairs.flatMap(([a, b]: [{ date: string }, { date: string }]) => [a.date, b.date]));
		expect(allDates.has("2024-08-19T12:00:00.000Z")).toBe(true);
		expect(allDates.has("2024-08-19T12:15:00.000Z")).toBe(false);
	});

	it("includes the 7-calendar-day-apart pair (regression for the Math.ceil bug)", () => {
		const pairs = getAssessmentSlots("test-clinician-id");
		const has = pairs.some(
			([a, b]: [{ date: string }, { date: string }]) =>
				a.date === "2024-08-21T12:00:00.000Z" && b.date === "2024-08-28T12:15:00.000Z"
		);
		expect(has).toBe(true);
	});
});
