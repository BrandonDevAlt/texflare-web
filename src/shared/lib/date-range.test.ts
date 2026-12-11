import { currentMonth, lastDays, rangeToIso, toDateInput } from './date-range';

describe('date ranges', () => {
  const now = new Date(2026, 11, 10, 15, 0);

  it('formats a local date', () => {
    expect(toDateInput(now)).toBe('2026-12-10');
  });

  it('builds the last N days including today', () => {
    expect(lastDays(30, now)).toEqual({ from: '2026-11-11', to: '2026-12-10' });
  });

  it('starts the month on day 1', () => {
    expect(currentMonth(now).from).toBe('2026-12-01');
  });

  it('covers the whole last day', () => {
    const range = rangeToIso('2026-12-01', '2026-12-10');
    expect(new Date(range.from) < new Date(range.to)).toBe(true);
    expect(
      new Date(range.to).getTime() - new Date('2026-12-10T00:00:00').getTime(),
    ).toBe(86_399_999);
  });
});
