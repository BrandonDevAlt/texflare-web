import { z } from 'zod';

export const signUpFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Ingresa tu correo')
    .email('Correo no válido'),
  password: z
    .string()
    .min(12, 'La contraseña debe tener al menos 12 caracteres')
    .max(128, 'La contraseña no puede superar 128 caracteres'),
  businessName: z
    .string()
    .trim()
    .min(2, 'El nombre del negocio debe tener al menos 2 caracteres')
    .max(120, 'Máximo 120 caracteres'),
  branchName: z
    .string()
    .trim()
    .min(2, 'El nombre de la sede debe tener al menos 2 caracteres')
    .max(120, 'Máximo 120 caracteres'),
  branchAddress: z.string().trim().max(250, 'Máximo 250 caracteres'),
});

export type SignUpFormValues = z.infer<typeof signUpFormSchema>;
