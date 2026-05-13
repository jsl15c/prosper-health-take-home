import { ALL_PSYCHOLOGISTS, getSlotsForClinician } from "@mocks/clinician-slots";
import { patient } from "@starter-code/mock-patient";
import type { Patient } from "@starter-code/patient";
import {
	type AvailableSlot,
	getMaxAppointmentSlots,
	getSecondSessionOptions,
} from "@utils/slot";

// Return the psychologist ids that accept this patient's insurance and operate in their state.
function getQualifiedPsychologistIds(patient: Patient): string[] {
	return ALL_PSYCHOLOGISTS.filter(
		(c) =>
			c.clinicianType === "PSYCHOLOGIST" &&
			c.states.includes(patient.state) &&
			c.insurances.includes(patient.insurance)
	).map((c) => c.id);
}

// get all possible assessment slots for a patient across all psychologists
export function getAssessmentSlots(patient: Patient): AvailableSlot[] {
	const qualifiedIds = getQualifiedPsychologistIds(patient);
	const allSlots: AvailableSlot[] = [];
	for (const clinicianId of qualifiedIds) {
		const availability = getSlotsForClinician(clinicianId).filter((s) => s.length === 90);
		allSlots.push(...getMaxAppointmentSlots(availability));
	}
	allSlots.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
	return allSlots;
}

// Mock scenario
const session1Options = getAssessmentSlots(patient);
console.log(`${session1Options.length} assessment 1 slots`);
const assessment1 = session1Options[0];
console.log("Booked session 1:", assessment1);
const clinicianSlots = getMaxAppointmentSlots(
	getSlotsForClinician(assessment1.clinicianId).filter((s) => s.length === 90)
);
const assessment2Slots = getSecondSessionOptions(assessment1, clinicianSlots);
console.log(`${assessment2Slots.length} assessment 2 slots`);
console.log(assessment2Slots);
const assessment2 = assessment2Slots[0];
console.log("Patient books session 2:", assessment2);
