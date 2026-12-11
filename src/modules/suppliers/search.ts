import { z } from 'zod';

export const suppliersSearchSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1).default(1),
  q: z.string().catch('').default(''),
});
