import { MOCK_SLOT_DATA } from "@starter-code/mock-slot-data";
import type { AvailableSlot } from "@utils/slot";

// Two psychologists with distinct IDs, used to demo the patient/state/insurance match
// and the per-clinician slot association.
export const PSYCHOLOGIST_A_ID = "9c516382-c5b2-4677-a7ac-4e100fa35bdd"; // Jane Doe — AETNA/CIGNA, NY/CA
export const PSYCHOLOGIST_B_ID = "b1c0f5e2-3d4a-4877-b5ac-4e100fa35bdd"; // John Smith — BCBS, FL/CA

// Mock association: split MOCK_SLOT_DATA between the two clinicians.
const half = Math.floor(MOCK_SLOT_DATA.length / 2);

export const CLINICIAN_SLOTS: Record<string, AvailableSlot[]> = {
	[PSYCHOLOGIST_A_ID]: MOCK_SLOT_DATA.slice(0, half),
	[PSYCHOLOGIST_B_ID]: MOCK_SLOT_DATA.slice(half),
};

export function getSlotsForClinician(clinicianId: string): AvailableSlot[] {
	return CLINICIAN_SLOTS[clinicianId] ?? [];
}
