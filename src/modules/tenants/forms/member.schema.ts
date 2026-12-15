import { z } from 'zod';
import { assignableRoles } from './roles';

export const addMemberFormSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email('Escribe un correo válido')),
  roles: z.array(z.enum(assignableRoles)).min(1, 'Elige al menos un rol'),
});

export type AddMemberFormValues = z.infer<typeof addMemberFormSchema>;
