import { z } from 'zod';

export const createTenantFormSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(120, 'Máximo 120 caracteres'),
  branchName: z
    .string()
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(120, 'Máximo 120 caracteres'),
  ownerEmail: z
    .string()
    .trim()
    .min(1, 'Ingresa el correo del propietario')
    .email('Correo no válido'),
});

export type CreateTenantFormValues = z.infer<typeof createTenantFormSchema>;
