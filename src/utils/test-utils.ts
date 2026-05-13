import { AvailableSlot } from "@utils/slot";

export function daysFromNow(n: number): string {
	const d = new Date();
	d.setDate(d.getDate() + n);
	return d.toISOString();
}

export function makeSlot(
	_id: string,
	date: string,
	length: number,
	clinicianId = "mock-clinician-id"
): AvailableSlot {
	return { date, length, clinicianId };
}
