import { z } from 'zod';
import { productionStatuses } from '@/shared/api/entities';

export const productionSearchSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1).default(1),
  status: z.enum(productionStatuses).optional().catch(undefined),
});

export const recipesSearchSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1).default(1),
  q: z.string().catch('').default(''),
});
