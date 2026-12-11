import { z } from 'zod';

const page = z.coerce.number().int().min(1).catch(1).default(1);

export const materialsSearchSchema = z.object({
  page,
  q: z.string().catch('').default(''),
});

export const movementsSearchSchema = z.object({
  page,
  direction: z.enum(['in', 'out']).optional().catch(undefined),
});

export const alertsSearchSchema = z.object({ page });
