import { z } from 'zod';
import { modalSearchShape } from '@/shared/router/use-modal-search';

const page = z.coerce.number().int().min(1).catch(1).default(1);

export const materialsSearchSchema = z.object({
  page,
  q: z.string().catch('').default(''),
});

export const movementsSearchSchema = z.object({
  page,
  direction: z.enum(['in', 'out']).optional().catch(undefined),
  ...modalSearchShape,
});

export const alertsSearchSchema = z.object({ page });
