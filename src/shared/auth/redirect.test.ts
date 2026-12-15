import { safeRedirect } from './redirect';

describe('safeRedirect', () => {
  it('keeps same-app paths', () => {
    expect(safeRedirect('/orders?page=2')).toBe('/orders?page=2');
  });

  it('never redirects back to an auth screen', () => {
    expect(safeRedirect('/sign-in')).toBe('/');
    expect(safeRedirect('/sign-in?redirect=%2Fsign-in')).toBe('/');
    expect(safeRedirect('/reset-password?token=x')).toBe('/');
    expect(safeRedirect('/sign-in-history')).toBe('/sign-in-history');
  });

  it('rejects external or malformed targets', () => {
    expect(safeRedirect('https://evil.test')).toBe('/');
    expect(safeRedirect('//evil.test')).toBe('/');
    expect(safeRedirect('/\\evil.test')).toBe('/');
    expect(safeRedirect(undefined)).toBe('/');
    expect(safeRedirect(42)).toBe('/');
  });
});
