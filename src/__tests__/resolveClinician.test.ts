import { type AssessmentSessionSlot, resolveClinician } from "@utils/slot";

function makeSession(candidateClinicianIds: string[]): AssessmentSessionSlot {
	return { date: "2024-08-19T12:00:00.000Z", length: 90, candidateClinicianIds };
}

describe("resolveClinician", () => {
	it("returns the only matching candidate when there is one", () => {
		const s1 = makeSession(["A", "B"]);
		const s2 = makeSession(["B", "C"]);
		expect(resolveClinician(s1, s2)).toBe("B");
	});

	it("returns null when no candidate can fulfill both sessions", () => {
		const s1 = makeSession(["A"]);
		const s2 = makeSession(["B"]);
		expect(resolveClinician(s1, s2)).toBeNull();
	});

	it("prefers the first overlapping candidate by session 1's order", () => {
		const s1 = makeSession(["A", "B", "C"]);
		const s2 = makeSession(["C", "B"]);
		// Iteration order follows session 1: B comes before C in s1.candidateClinicianIds.
		expect(resolveClinician(s1, s2)).toBe("B");
	});

	it("returns the candidate when both sessions name a single shared clinician", () => {
		const s1 = makeSession(["A"]);
		const s2 = makeSession(["A"]);
		expect(resolveClinician(s1, s2)).toBe("A");
	});
});
