import type { TenantRole } from '@/shared/auth/session.schema';

/** Roles an admin can assign. The owner is never assigned from the UI. */
export const assignableRoles = [
  'admin',
  'sales',
  'production',
  'delivery',
] as const satisfies readonly TenantRole[];

export type AssignableRole = (typeof assignableRoles)[number];

export function isAssignable(role: TenantRole): role is AssignableRole {
  return (assignableRoles as readonly TenantRole[]).includes(role);
}

export function toggleRole(
  roles: readonly AssignableRole[],
  role: AssignableRole,
): AssignableRole[] {
  return roles.includes(role)
    ? roles.filter((current) => current !== role)
    : assignableRoles.filter(
        (candidate) => candidate === role || roles.includes(candidate),
      );
}

export function sameRoles(
  a: readonly AssignableRole[],
  b: readonly AssignableRole[],
): boolean {
  return a.length === b.length && a.every((role) => b.includes(role));
}
