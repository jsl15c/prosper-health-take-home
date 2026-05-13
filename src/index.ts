import { PSYCHOLOGIST_A_ID, getSlotsForClinician } from "@mocks/clinician-slots";
import {
  getCombinations,
  getMaxAppointmentSlots,
  getSecondSessionOptions,
} from "@utils/slot";

// hypothetical relation mock data to get clinician availability
function getClinicianAvailability(clinicianId: string, length: number) {
	return getSlotsForClinician(clinicianId).filter((slot) => slot.length === length);
}

// return all possible assessment slot pairs for a given clinician
// hypothetically would also filter clinicians by patient insurance and state
export function getAssessmentSlots(clinicianId: string) {
	const availability = getClinicianAvailability(clinicianId, 90);
	const bookableSlots = getMaxAppointmentSlots(availability);
	return getCombinations(bookableSlots);
}

// Mock scenario

const clinicianId = PSYCHOLOGIST_A_ID;
// 1. Surface all valid 2-session pairs for the chosen psychologist.
const assessmentPairs = getAssessmentSlots(clinicianId);
console.log(`Found ${assessmentPairs.length} possible assessment pairs for clinician ${clinicianId}`);
// 2. Patient picks the first pair → first slot becomes their booked session 1.
const [bookedSession1] = assessmentPairs[0];
console.log("Patient books session 1:", bookedSession1);
// 3. Now show the patient every other valid session 2 they could pick from.
const session2Options = getSecondSessionOptions(
	bookedSession1,
	getClinicianAvailability(clinicianId, 90)
);
console.log(`${session2Options.length} options for session 2 (different day, within 7 days):`);
console.log(session2Options);
// 4. Patient picks one → both sessions are scheduled.
const bookedSession2 = session2Options[0];
console.log("Patient books session 2:", bookedSession2);
