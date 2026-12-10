import { z } from 'zod';

export const forgotPasswordFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Ingresa tu correo')
    .email('Correo no válido'),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordFormSchema>;
