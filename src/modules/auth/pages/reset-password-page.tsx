import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useSearch } from '@tanstack/react-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import { useAuthControllerResetPassword } from '@/shared/api/generated/endpoints';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import { AuthLayout } from '../components/auth-layout';
import {
  resetPasswordFormSchema,
  type ResetPasswordFormValues,
} from '../forms/reset-password.schema';
import { RequiredFields } from '@/shared/forms/required-fields';

export function ResetPasswordPage() {
  const search: { token?: unknown } = useSearch({ strict: false });
  const token = typeof search.token === 'string' ? search.token : '';
  const reset = useAuthControllerResetPassword();
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string | undefined>();
  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });
  const errors = form.formState.errors;

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(undefined);
    try {
      await reset.mutateAsync({ data: { token, password: values.password } });
      setDone(true);
    } catch (error) {
      setFormError(
        describeError(error, {
          400: 'El enlace no es válido o ya se usó. Pide uno nuevo.',
        }),
      );
    }
  });

  if (token === '') {
    return (
      <AuthLayout title="Nueva contraseña">
        <Alert tone="error">El enlace no es válido.</Alert>
        <Link to="/forgot-password">Pedir un enlace nuevo</Link>
      </AuthLayout>
    );
  }

  if (done) {
    return (
      <AuthLayout title="Nueva contraseña">
        <Alert tone="success">
          Tu contraseña cambió y se cerraron tus sesiones abiertas.
        </Alert>
        <Link to="/sign-in">Iniciar sesión</Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Nueva contraseña">
      <RequiredFields schema={resetPasswordFormSchema}>
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <TextField
            label="Contraseña nueva (mínimo 12 caracteres)"
            type="password"
            autoComplete="new-password"
            error={errors.password?.message}
            {...form.register('password')}
          />
          <TextField
            label="Repite la contraseña"
            type="password"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...form.register('confirmPassword')}
          />
          {formError ? <Alert tone="error">{formError}</Alert> : null}
          <Button type="submit" disabled={reset.isPending}>
            Cambiar contraseña
          </Button>
        </form>
      </RequiredFields>
      {formError ? (
        <Link to="/forgot-password">Pedir un enlace nuevo</Link>
      ) : null}
    </AuthLayout>
  );
}
