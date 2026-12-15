import { z } from 'zod';
import { tenantRoleSchema } from '@/shared/auth/session.schema';
import { pageSchema } from '@/shared/api/response-schemas';

export const memberSchema = z.object({
  membershipId: z.string(),
  userId: z.string(),
  email: z.string(),
  isOwner: z.boolean(),
  isActive: z.boolean(),
  roles: z.array(tenantRoleSchema),
});

export type Member = z.infer<typeof memberSchema>;

export const memberPageSchema = pageSchema(memberSchema);

/** Result of adding a person; `temporaryPassword` exists only for a brand-new account. */
export const addedMemberSchema = z.object({
  membershipId: z.string(),
  email: z.string(),
  temporaryPassword: z.string().optional(),
});

export const temporaryPasswordSchema = z.object({
  temporaryPassword: z.string(),
});
