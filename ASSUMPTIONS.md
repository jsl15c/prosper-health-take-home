
# Jarrod Assumptions - Prosper Health Engineering Take Home
  
### Assumptions:
- Psychologists are permitted to also conduct therapy sessions (likely at a higher cost than therapists), so 60min slots may appear in their availability data and must be filtered by length for assessments
- Getting availability for assessments fetches all times across qualified (insurance and state) psychologists to ensure maximum options for patient
	- Only then will a clinician be decided upon, and the subsequent assessment #2 will only show that clinician's times (must be performed by same clinician as #1)
	- This creates an edge case where two clinicians from session 1 share the same availability the patient chooses. In this case, the second selected time will determine which clinician the patient will meet.
	- Since assessments need to be booked at the same time, no edge case for billing the incorrect provider (diff clinician for #1 vs #2)
	- This would _not_ be the case for therapists as a patient may like or have a stronger preference for their main provider throughout treatment (more so than the person conducting the assessment)
- For testing, all appointments in `MOCK_SLOT_DATA` are used across all clinicians 

### End user assumptions:
- Patients _are not_ very opinionated about the clinician conducting their assessment
	- sacrifice provider choice for max availability
- Patients _are_ more opinionated about the clinician conducting their therapy

- `"These sessions must be on different days but no more than 7 days apart."`
	- I would like to eventually add validation on the client to ensure Psychologists are aware of this and always have an even number of valid slots to ensure patient booking
 