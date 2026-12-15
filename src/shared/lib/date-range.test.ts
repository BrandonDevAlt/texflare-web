import {
  currentMonth,
  lastDays,
  rangeToQuery,
  toDateInput,
} from './date-range';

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

  it('sends calendar days, not timestamps (the API rejects ISO datetimes)', () => {
    expect(rangeToQuery('2026-12-01', '2026-12-10')).toEqual({
      from: '2026-12-01',
      to: '2026-12-10',
    });
    expect(rangeToQuery('2026-12-01', '2026-12-10').to).toMatch(
      /^\d{4}-\d{2}-\d{2}$/,
    );
  });
});
