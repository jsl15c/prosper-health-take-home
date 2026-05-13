import type { Clinician } from "@starter-code/clinician";
import { MOCK_SLOT_DATA } from "@starter-code/mock-slot-data";
import type { AvailableSlot } from "@utils/slot";

// Factory so each clinician gets its own fresh `appointments` / `availableSlots` arrays.
function makeBaseClinician() {
	return {
		appointments: [],
		availableSlots: [],
		createdAt: new Date(),
		updatedAt: new Date(),
	};
}

export const PSYCHOLOGIST_A: Clinician = {
	...makeBaseClinician(),
	id: "9c516382-c5b2-4677-a7ac-4e100fa35bdd",
	firstName: "Jane",
	lastName: "Doe",
	states: ["NY", "CA"],
	insurances: ["AETNA", "CIGNA"],
	clinicianType: "PSYCHOLOGIST",
	maxDailyAppointments: 2,
	maxWeeklyAppointments: 8,
};

export const PSYCHOLOGIST_B: Clinician = {
	...makeBaseClinician(),
	id: "b1c0f5e2-3d4a-4877-b5ac-4e100fa35bdd",
	firstName: "John",
	lastName: "Smith",
	states: ["NY"],
	insurances: ["AETNA"],
	clinicianType: "PSYCHOLOGIST",
	maxDailyAppointments: 3,
	maxWeeklyAppointments: 10,
};

export const PSYCHOLOGIST_C: Clinician = {
	...makeBaseClinician(),
	id: "c2d1e5f0-4d4a-4877-b5ac-4e100fa35bdd",
	firstName: "Mary",
	lastName: "Johnson",
	states: ["FL"],
	insurances: ["BCBS"],
	clinicianType: "PSYCHOLOGIST",
	maxDailyAppointments: 4,
	maxWeeklyAppointments: 12,
};

export const ALL_PSYCHOLOGISTS: Clinician[] = [PSYCHOLOGIST_A, PSYCHOLOGIST_B, PSYCHOLOGIST_C];

// Split MOCK_SLOT_DATA across all three psychologists.
const third = Math.floor(MOCK_SLOT_DATA.length / 3);
const RAW_CLINICIAN_SLOTS: Record<string, { length: number; date: string }[]> = {
	[PSYCHOLOGIST_A.id]: MOCK_SLOT_DATA.slice(0, third),
	[PSYCHOLOGIST_B.id]: MOCK_SLOT_DATA.slice(third, third * 2),
	[PSYCHOLOGIST_C.id]: MOCK_SLOT_DATA.slice(third * 2),
};

// Returns slots tagged with the clinician they belong to.
export function getSlotsForClinician(clinicianId: string): AvailableSlot[] {
	return (RAW_CLINICIAN_SLOTS[clinicianId] ?? []).map((slot) => ({
		...slot,
		clinicianId,
	}));
}

// Mock already-booked appointment times per clinician. Real implementation would query
// the Appointment table; the shape (clinicianId/date/length) is what the capacity logic needs.
const CLINICIAN_BOOKED_TIMES: Record<string, AvailableSlot[]> = {
	[PSYCHOLOGIST_A.id]: [
		// 2 same-day bookings on 2024-08-19 → hits maxDailyAppointments=2 for that day.
		{ clinicianId: PSYCHOLOGIST_A.id, date: "2024-08-19T18:00:00.000Z", length: 90 },
		{ clinicianId: PSYCHOLOGIST_A.id, date: "2024-08-19T20:00:00.000Z", length: 90 },
	],
	[PSYCHOLOGIST_B.id]: [
		// One booking overlapping a known availability slot (to demo excludeBookedTimes).
		{ clinicianId: PSYCHOLOGIST_B.id, date: "2024-09-09T12:00:00.000Z", length: 90 },
	],
	[PSYCHOLOGIST_C.id]: [],
};

export function getBookedTimesForClinician(clinicianId: string): AvailableSlot[] {
	return CLINICIAN_BOOKED_TIMES[clinicianId] ?? [];
}
