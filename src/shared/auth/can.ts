import type { SessionUser, TenantRole } from './session.schema';

/**
 * Decides what the UI shows. It is NOT security: the backend decides and
 * answers 403/404. Mirrors `hasTenantRole` of the backend: verified email,
 * an active tenant and one of the roles (the owner always passes).
 */
export function canAccess(
  user: SessionUser | null,
  allowedRoles?: readonly TenantRole[],
): boolean {
  if (!user) {
    return false;
  }
  if (allowedRoles === undefined) {
    return true;
  }
  if (!user.emailVerified || user.activeTenantId === undefined) {
    return false;
  }
  return user.roles.some(
    (role) => role === 'owner' || allowedRoles.includes(role),
  );
}
