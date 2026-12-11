import { z } from 'zod';
import { optionalText, requiredText } from '@/shared/forms/fields';

export const customerFormSchema = z.object({
  name: requiredText(120),
  email: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || z.email().safeParse(value).success,
      'Correo inválido',
    ),
  phone: optionalText(40),
  document: optionalText(40),
  address: optionalText(200),
  notes: optionalText(500),
});
export type CustomerFormValues = z.infer<typeof customerFormSchema>;
