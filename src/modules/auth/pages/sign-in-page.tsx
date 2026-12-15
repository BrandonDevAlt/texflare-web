import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import { useAuthControllerSignIn } from '@/shared/api/generated/endpoints';
import { queryKeys } from '@/shared/api/query-keys';
import { safeRedirect } from '@/shared/auth/redirect';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { PasswordField } from '@/shared/ui/password-field';
import { TextField } from '@/shared/ui/text-field';
import { AuthLayout } from '../components/auth-layout';
import {
  signInFormSchema,
  type SignInFormValues,
} from '../forms/sign-in.schema';
import { RequiredFields } from '@/shared/forms/required-fields';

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
      setFormError(
        describeError(error, {
          403: 'Verifica tu correo antes de iniciar sesión. Revisa el enlace que te enviamos al registrarte.',
        }),
      );
    }
  });

  return (
    <AuthLayout title="Iniciar sesión" redirectIfSignedIn>
      <RequiredFields schema={signInFormSchema}>
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <TextField
            label="Correo"
            type="email"
            autoComplete="username"
            error={form.formState.errors.email?.message}
            {...form.register('email')}
          />
          <PasswordField
            label="Contraseña"
            autoComplete="current-password"
            error={form.formState.errors.password?.message}
            {...form.register('password')}
          />
          {formError ? <Alert tone="error">{formError}</Alert> : null}
          <Button type="submit" disabled={signIn.isPending}>
            Iniciar sesión
          </Button>
        </form>
      </RequiredFields>
      <p className="flex flex-col gap-1 text-sm">
        <Link to="/forgot-password">¿Olvidaste tu contraseña?</Link>
        <Link to="/sign-up">Crear una cuenta y registrar mi negocio</Link>
      </p>
    </AuthLayout>
  );
}
