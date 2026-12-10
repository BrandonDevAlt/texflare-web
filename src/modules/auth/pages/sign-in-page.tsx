import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { isApiError } from '@/shared/api/api-error';
import { useAuthControllerSignIn } from '@/shared/api/generated/endpoints';
import { queryKeys } from '@/shared/api/query-keys';
import { safeRedirect } from '@/shared/auth/redirect';
import { env } from '@/shared/config/env';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import {
  signInFormSchema,
  type SignInFormValues,
} from '../forms/sign-in.schema';

function messageFor(error: unknown): string {
  if (isApiError(error)) {
    if (error.status === 403) {
      return 'Verifica tu correo antes de iniciar sesión.';
    }
    if (error.status === 429) {
      return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.';
    }
    return error.message;
  }
  return 'No se pudo conectar con el servidor.';
}

export function SignInPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const search: { redirect?: unknown } = useSearch({ strict: false });
  const [formError, setFormError] = useState<string | undefined>();
  const signIn = useAuthControllerSignIn();
  const form = useForm<SignInFormValues>({
    resolver: zodResolver(signInFormSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(undefined);
    try {
      await signIn.mutateAsync({ data: values });
      await queryClient.invalidateQueries({ queryKey: queryKeys.session });
      await navigate({ to: safeRedirect(search.redirect) });
    } catch (error) {
      setFormError(messageFor(error));
    }
  });

  return (
    <main className="mx-auto flex max-w-sm flex-col gap-4 p-6">
      <h1 className="text-xl font-semibold">{env.VITE_APP_NAME}</h1>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <TextField
          label="Correo"
          type="email"
          autoComplete="username"
          error={form.formState.errors.email?.message}
          {...form.register('email')}
        />
        <TextField
          label="Contraseña"
          type="password"
          autoComplete="current-password"
          error={form.formState.errors.password?.message}
          {...form.register('password')}
        />
        {formError ? <p role="alert">{formError}</p> : null}
        <Button type="submit" disabled={signIn.isPending}>
          Iniciar sesión
        </Button>
      </form>
    </main>
  );
}
