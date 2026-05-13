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
