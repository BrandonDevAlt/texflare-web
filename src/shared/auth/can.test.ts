import { canAccess } from './can';
import type { SessionUser } from './session.schema';

function user(overrides: Partial<SessionUser> = {}): SessionUser {
  return {
    id: 'u1',
    email: 'a@b.co',
    emailVerified: true,
    isSuperadmin: false,
    memberships: [],
    activeTenantId: 't1',
    roles: ['sales'],
    ...overrides,
  };
}

describe('canAccess', () => {
  it('hides everything without a session', () => {
    expect(canAccess(null)).toBe(false);
    expect(canAccess(null, ['admin'])).toBe(false);
  });

  it('shows items without role restriction to any session', () => {
    expect(canAccess(user())).toBe(true);
  });

  it('allows a listed role', () => {
    expect(canAccess(user({ roles: ['sales'] }), ['admin', 'sales'])).toBe(
      true,
    );
  });

  it('denies a role that is not listed', () => {
    expect(canAccess(user({ roles: ['delivery'] }), ['admin', 'sales'])).toBe(
      false,
    );
  });

  it('lets the owner pass every role check', () => {
    expect(canAccess(user({ roles: ['owner'] }), ['admin'])).toBe(true);
  });

  it('denies without an active tenant or verified email', () => {
    const { activeTenantId: _omitted, ...withoutTenant } = user();
    expect(canAccess(withoutTenant, ['sales'])).toBe(false);
    expect(canAccess(user({ emailVerified: false }), ['sales'])).toBe(false);
  });
});
