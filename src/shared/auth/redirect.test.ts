import { safeRedirect } from './redirect';

describe('safeRedirect', () => {
  it('keeps same-app paths', () => {
    expect(safeRedirect('/orders?page=2')).toBe('/orders?page=2');
  });

  it('rejects external or malformed targets', () => {
    expect(safeRedirect('https://evil.test')).toBe('/');
    expect(safeRedirect('//evil.test')).toBe('/');
    expect(safeRedirect('/\\evil.test')).toBe('/');
    expect(safeRedirect(undefined)).toBe('/');
    expect(safeRedirect(42)).toBe('/');
  });
});
