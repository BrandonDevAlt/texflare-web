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

/** Date inputs (browser zone) to an inclusive ISO range: start of `from` to end of `to`. */
export function rangeToIso(
  from: string,
  to: string,
): { from: string; to: string } {
  return {
    from: new Date(`${from}T00:00:00`).toISOString(),
    to: new Date(`${to}T23:59:59.999`).toISOString(),
  };
}
