// Difference between two dates in whole calendar days (UTC).
// Same calendar day → 0. Next UTC day → 1. Times of day are ignored.
export function getDateDifferenceInDays(date1: Date, date2: Date): number {
	const d1 = Date.UTC(date1.getUTCFullYear(), date1.getUTCMonth(), date1.getUTCDate());
	const d2 = Date.UTC(date2.getUTCFullYear(), date2.getUTCMonth(), date2.getUTCDate());
	return Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
}
