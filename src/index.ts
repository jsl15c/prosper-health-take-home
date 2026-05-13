import {
	ALL_PSYCHOLOGISTS,
	getBookedTimesForClinician,
	getSlotsForClinician,
} from "@mocks/clinician-slots";
import { patient } from "@starter-code/mock-patient";
import type { Patient } from "@starter-code/patient";
import {
	ASSESSMENT_DURATION_MINUTES,
	applyCapacityLimits,
	dedupeByTime,
	excludeBookedTimes,
	getMaxAppointmentSlots,
	getSecondSessionOptions,
	resolveClinician,
	type AssessmentSessionSlot,
	type AvailableSlot,
} from "@utils/slot";

// filter psychologists by patient's insurance and state
function getQualifiedPsychologistIds(patient: Patient): string[] {
	return ALL_PSYCHOLOGISTS.filter(
		(c) =>
			c.clinicianType === "PSYCHOLOGIST" &&
			c.states.includes(patient.state) &&
			c.insurances.includes(patient.insurance)
	).map((c) => c.id);
}

// get assessment slots for a clinician, filter out booked times and capacity caps
function getBookableSlotsForClinician(clinicianId: string): AvailableSlot[] {
	const clinician = ALL_PSYCHOLOGISTS.find((c) => c.id === clinicianId);
	if (!clinician) return [];
	const availability = getSlotsForClinician(clinicianId).filter(
		(s) => s.length === ASSESSMENT_DURATION_MINUTES
	);
	const booked = getBookedTimesForClinician(clinicianId);
	const notDoubleBooked = excludeBookedTimes(availability, booked);
	const withinCaps = applyCapacityLimits(
		notDoubleBooked,
		booked,
		clinician.maxDailyAppointments,
		clinician.maxWeeklyAppointments
	);
	return getMaxAppointmentSlots(withinCaps);
}

// get all possible assessment slots for a patient if the clinicians are qualified
export function getAssessmentSlots(patient: Patient): AssessmentSessionSlot[] {
	const qualifiedIds = getQualifiedPsychologistIds(patient);
	const allSlots: AvailableSlot[] = qualifiedIds.flatMap(getBookableSlotsForClinician);
	return dedupeByTime(allSlots);
}

export function jarrodTakeHome() {
	const session1Options = getAssessmentSlots(patient);
	console.log(`${session1Options.length} assessment 1 slots`);
	if (session1Options.length === 0) {
		console.log("No qualified psychologists.");
		return;
	}
	const assessment1 = session1Options[0];
	console.log("Session 1:", assessment1);

	// Session 2 must be with the same clinician as 1
	const perClinicianBookable = new Map<string, AvailableSlot[]>();
	for (const id of assessment1.candidateClinicianIds) {
		perClinicianBookable.set(id, getBookableSlotsForClinician(id));
	}
	const assessment2Slots = getSecondSessionOptions(assessment1, perClinicianBookable);
	console.log(`${assessment2Slots.length} assessment 2 slots`);
	console.log(assessment2Slots);
	if (assessment2Slots.length === 0) {
		console.log("No valid session 2 slots");
		return;
	}
	const assessment2 = assessment2Slots[0];
	const assignedClinicianId = resolveClinician(assessment1, assessment2);
	console.log("Session 2:", assessment2);
	console.log("Assigned clinician:", assignedClinicianId);
}

if (require.main === module) {
	jarrodTakeHome();
}