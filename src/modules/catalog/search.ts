import { z } from 'zod';

const page = z.coerce.number().int().min(1).catch(1).default(1);

export const productsSearchSchema = z.object({
  page,
  q: z.string().catch('').default(''),
});

export const variantsSearchSchema = z.object({
  page,
  q: z.string().catch('').default(''),
});
