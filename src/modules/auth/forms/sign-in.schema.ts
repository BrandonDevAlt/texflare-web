import { z } from 'zod';

export const signInFormSchema = z.object({
  email: z.string().min(1, 'Ingresa tu correo').email('Correo no válido'),
  password: z.string().min(1, 'Ingresa tu contraseña'),
});

export type SignInFormValues = z.infer<typeof signInFormSchema>;
