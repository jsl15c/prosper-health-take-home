
# Jarrod Assumptions - Prosper Health Engineering Take Home
  
### Assumptions:
- Psychologists are permitted to also conduct therapy sessions (likely at a higher cost than therapists), so 60min slots may appear in their availability data and must be filtered by length for assessments
- Getting availability for assessments fetches all times across qualified (insurance and state) psychologists to ensure maximum options for patient
	- Only then will a clinician be decided upon, and the subsequent assessment #2 will only show that clinician's times (must be performed by same clinician as #1)
	- This would _not_ be the case for therapists as a patient may like or have a stronger preference for their main provider throughout treatment (more so than the person conducting the assessment)
- For testing, all appointments in `MOCK_SLOT_DATA` are used across all clinicians 

- `"These sessions must be on different days but no more than 7 days apart."`
	- I would like to eventually add validation on the client to ensure Psychologists are aware of this and always have an even number of valid slots to ensure patient booking
 