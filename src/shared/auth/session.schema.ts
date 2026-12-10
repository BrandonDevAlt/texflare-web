import { z } from 'zod';

/**
 * Shape of `GET /auth/me`. The OpenAPI does not document this response yet
 * (it is generated as `void`), so it is described here until the backend does.
 */
export const tenantRoleSchema = z.enum([
  'owner',
  'admin',
  'sales',
  'production',
  'delivery',
]);

export type TenantRole = z.infer<typeof tenantRoleSchema>;

export const membershipSchema = z.object({
  tenantId: z.string(),
  tenantName: z.string(),
  roles: z.array(tenantRoleSchema),
  isOwner: z.boolean(),
  defaultBranchId: z.string().nullable(),
});

export const sessionUserSchema = z.object({
  id: z.string(),
  email: z.string(),
  emailVerified: z.boolean(),
  isSuperadmin: z.boolean(),
  memberships: z.array(membershipSchema),
  activeTenantId: z.string().optional(),
  activeBranchId: z.string().optional(),
  roles: z.array(tenantRoleSchema),
});

export type SessionUser = z.infer<typeof sessionUserSchema>;
export type Membership = z.infer<typeof membershipSchema>;
