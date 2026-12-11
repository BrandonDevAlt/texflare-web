import { z } from 'zod';

const page = z.coerce.number().int().min(1).catch(1).default(1);

export const stockSearchSchema = z.object({
  page,
  q: z.string().catch('').default(''),
  branchId: z.string().catch('').default(''),
  low: z.enum(['true', 'false']).optional().catch(undefined),
});

export const alertsSearchSchema = z.object({ page });

export const movementsSearchSchema = z.object({
  page,
  direction: z.enum(['in', 'out']).optional().catch(undefined),
});
