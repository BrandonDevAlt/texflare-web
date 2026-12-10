import { z } from 'zod';

const name = z
  .string()
  .trim()
  .min(2, 'El nombre debe tener al menos 2 caracteres')
  .max(120, 'Máximo 120 caracteres');

const address = z.string().trim().max(250, 'Máximo 250 caracteres');

export const createBranchFormSchema = z.object({
  name,
  code: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]{2,32}$/, 'Usa de 2 a 32 minúsculas, números o guiones'),
  address,
});

export const updateBranchFormSchema = z.object({ name, address });

export type CreateBranchFormValues = z.infer<typeof createBranchFormSchema>;
export type UpdateBranchFormValues = z.infer<typeof updateBranchFormSchema>;
