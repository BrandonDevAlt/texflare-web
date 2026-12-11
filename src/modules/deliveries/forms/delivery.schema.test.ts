import { toIso, toLocalInput } from './delivery.schema';

describe('delivery dates', () => {
  it('converts a local input to ISO and back', () => {
    const iso = toIso('2026-12-10T14:30');
    expect(iso).toBeDefined();
    expect(toLocalInput(iso ?? null)).toBe('2026-12-10T14:30');
  });

  it('treats empty or invalid input as no date', () => {
    expect(toIso('')).toBeUndefined();
    expect(toIso('nope')).toBeUndefined();
    expect(toLocalInput(null)).toBe('');
  });
});
