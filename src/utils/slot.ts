import { getDateDifferenceInDays } from "@utils/date";

export const ASSESSMENT_DURATION_MINUTES = 90;

export type AvailableSlot = {
	clinicianId: string;
	length: number;
	date: string;
};

// A session slot deduped across clinicians. `candidateClinicianIds` are the psychologists
// who can fulfill this time; the actual clinician is resolved once both sessions are picked.
export type AssessmentSessionSlot = {
	date: string;
	length: number;
	candidateClinicianIds: string[];
};

// Group slots by date/length and join clinicianIds
export function dedupeByTime(slots: AvailableSlot[]): AssessmentSessionSlot[] {
	const map = new Map<string, AssessmentSessionSlot>();
	for (const s of slots) {
		const key = `${s.date}|${s.length}`;
		const existing = map.get(key);
		if (existing) {
			if (!existing.candidateClinicianIds.includes(s.clinicianId)) {
				existing.candidateClinicianIds.push(s.clinicianId);
			}
		} else {
			map.set(key, {
				date: s.date,
				length: s.length,
				candidateClinicianIds: [s.clinicianId],
			});
		}
	}
	return Array.from(map.values()).sort(
		(a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
	);
}

// Given session 1 and session 2 picks, return the clinician who can fulfill both, or null.
export function resolveClinician(
	session1: AssessmentSessionSlot,
	session2: AssessmentSessionSlot
): string | null {
	return (
		session1.candidateClinicianIds.find((id) =>
			session2.candidateClinicianIds.includes(id)
		) ?? null
	);
}

// convert date to UTC day key
function getUtcDayKey(date: Date): string {
	return date.toISOString().slice(0, 10);
}

// get a UTC week key derived from the Monday of that ISO week
function getUtcWeekKey(date: Date): string {
	const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
	const day = d.getUTCDay() || 7; // Sun=0 → treat as 7
	d.setUTCDate(d.getUTCDate() - (day - 1)); // shift to Monday of that week
	return getUtcDayKey(d);
}

// filter out availability slots that overlap any already-booked appointment time
export function excludeBookedTimes(
	availability: AvailableSlot[],
	bookedTimes: AvailableSlot[]
): AvailableSlot[] {
	return availability.filter(
		(slot) => !bookedTimes.some((booked) => doSlotsOverlap(slot, booked))
	);
}

// filter out availability slots whose day or week is already at the clinician's daily/weekly cap
export function applyCapacityLimits(
	availability: AvailableSlot[],
	bookedTimes: AvailableSlot[],
	maxDailyAppointments: number,
	maxWeeklyAppointments: number
): AvailableSlot[] {
	const dailyCounts = new Map<string, number>();
	const weeklyCounts = new Map<string, number>();
	for (const appt of bookedTimes) {
		const d = new Date(appt.date);
		const dayKey = getUtcDayKey(d);
		const weekKey = getUtcWeekKey(d);
		dailyCounts.set(dayKey, (dailyCounts.get(dayKey) ?? 0) + 1);
		weeklyCounts.set(weekKey, (weeklyCounts.get(weekKey) ?? 0) + 1);
	}
	return availability.filter((slot) => {
		const d = new Date(slot.date);
		const dayKey = getUtcDayKey(d);
		const weekKey = getUtcWeekKey(d);
		if ((dailyCounts.get(dayKey) ?? 0) >= maxDailyAppointments) return false;
		if ((weeklyCounts.get(weekKey) ?? 0) >= maxWeeklyAppointments) return false;
		return true;
	});
}

// get the valid non overlapping slots from the same clinician that satisfy the assessment rule (diff day, within 7 days)
export function getSecondSessionOptions(
	firstSession: AssessmentSessionSlot,
	perClinicianBookable: Map<string, AvailableSlot[]>
): AssessmentSessionSlot[] {
	const collected: AvailableSlot[] = [];
	for (const clinicianId of firstSession.candidateClinicianIds) {
		const slots = perClinicianBookable.get(clinicianId) ?? [];
		for (const slot of slots) {
			const diff = getDateDifferenceInDays(new Date(firstSession.date), new Date(slot.date));
			if (diff >= 1 && diff <= 7) collected.push(slot);
		}
	}
	return dedupeByTime(collected);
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

