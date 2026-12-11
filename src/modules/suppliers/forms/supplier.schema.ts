import { z } from 'zod';
import { optionalText, requiredText } from '@/shared/forms/fields';

export const supplierFormSchema = z.object({
  name: requiredText(120),
  contactName: optionalText(120),
  email: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || z.email().safeParse(value).success,
      'Correo inválido',
    ),
  phone: optionalText(40),
  notes: optionalText(500),
});

export type SupplierFormValues = z.infer<typeof supplierFormSchema>;
