import { getDateDifferenceInDays } from "@utils/date";

export type AvailableSlot = {
	clinicianId: string;
	length: number;
	date: string;
};

// Given a first-session slot, returns the non-overlapping slots from the *same clinician*
// that satisfy the assessment rule (different day, within 7 days).
// `candidateSlots` should be the chosen clinician's already-bookable (max-filtered) availability.
export function getSecondSessionOptions(
	firstSession: AvailableSlot,
	candidateSlots: AvailableSlot[]
): AvailableSlot[] {
	return candidateSlots.filter((slot) => {
		if (slot.clinicianId !== firstSession.clinicianId) return false;
		if (slot.date === firstSession.date) return false;
		const diff = getDateDifferenceInDays(new Date(firstSession.date), new Date(slot.date));
		return diff >= 1 && diff <= 7;
	});
}

export function doSlotsOverlap(a: AvailableSlot, b: AvailableSlot): boolean {
	const aStart = new Date(a.date).getTime();
	const aEnd = aStart + a.length * 60 * 1000;
	const bStart = new Date(b.date).getTime();
	const bEnd = bStart + b.length * 60 * 1000;
	return aStart < bEnd && bStart < aEnd;
}

// get the max num of appt slots that do not overlap
export function getMaxAppointmentSlots(slots: AvailableSlot[]): AvailableSlot[] {
	const sortedAppts = [...slots].sort((a, b) => {
		// sort by end first, sorting by first results in false positives
		const endTimeA = new Date(a.date).getTime() + a.length * 60 * 1000;
		const endTimeB = new Date(b.date).getTime() + b.length * 60 * 1000;
		return endTimeA - endTimeB;
	});
	const result: AvailableSlot[] = [];
	let lastEndTime = -Infinity; // start with the earliest possible end time
	for (const appt of sortedAppts) {
		const startTime = new Date(appt.date).getTime();
		if (startTime >= lastEndTime) {
			result.push(appt);
			lastEndTime = startTime + appt.length * 60 * 1000;
		}
	}
	return result;
}

// Returns every pair of slots on different calendar days, no more than 7 days apart.
// Assumes the input is homogeneous in length (callers filter upstream).
export function getCombinations(availableSlots: AvailableSlot[]) {
	const sortedSlots = [...availableSlots].sort(
		(a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
	);
	return sortedSlots.flatMap((a, i) => {
		const pairs: [AvailableSlot, AvailableSlot][] = [];
		for (let j = i + 1; j < sortedSlots.length; j++) {
			const b = sortedSlots[j];
			const diff = getDateDifferenceInDays(new Date(a.date), new Date(b.date));
			if (diff > 7) break;
			if (diff < 1) continue; // same calendar day → assessment requires different days
			pairs.push([a, b]);
		}
		return pairs;
	});
}
