import { formatCents, parseToCents } from './money';

describe('money', () => {
  it('parses text to integer cents without float errors', () => {
    expect(parseToCents('25')).toBe(2500);
    expect(parseToCents('25.5')).toBe(2550);
    expect(parseToCents('25,05')).toBe(2505);
    expect(parseToCents('0.29')).toBe(29);
    expect(parseToCents('19.99')).toBe(1999);
  });

  it('rejects invalid amounts', () => {
    expect(parseToCents('')).toBeUndefined();
    expect(parseToCents('-1')).toBeUndefined();
    expect(parseToCents('1.234')).toBeUndefined();
    expect(parseToCents('abc')).toBeUndefined();
  });

  it('formats cents and rejects non-integers', () => {
    expect(formatCents(2500)).toContain('25');
    expect(() => formatCents(10.5)).toThrow(RangeError);
  });
});
