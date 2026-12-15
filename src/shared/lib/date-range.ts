/** `YYYY-MM-DD` in the browser zone. */
export function toDateInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Last `days` days including today, as date-input strings. */
export function lastDays(
  days: number,
  now = new Date(),
): { from: string; to: string } {
  const start = new Date(now);
  start.setDate(start.getDate() - (days - 1));
  return { from: toDateInput(start), to: toDateInput(now) };
}

/** First day of the month up to today. */
export function currentMonth(now = new Date()): { from: string; to: string } {
  return {
    from: toDateInput(new Date(now.getFullYear(), now.getMonth(), 1)),
    to: toDateInput(now),
  };
}

/**
 * Query params for the reports API. It takes inclusive calendar days
 * (`YYYY-MM-DD`, UTC), not timestamps, so the date inputs go as they are.
 */
export function rangeToQuery(
  from: string,
  to: string,
): { from: string; to: string } {
  return { from, to };
}
