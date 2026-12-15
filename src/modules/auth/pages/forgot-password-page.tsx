import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import { useAuthControllerForgotPassword } from '@/shared/api/generated/endpoints';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import { AuthLayout } from '../components/auth-layout';
import {
  forgotPasswordFormSchema,
  type ForgotPasswordFormValues,
} from '../forms/forgot-password.schema';
import { RequiredFields } from '@/shared/forms/required-fields';

export function ForgotPasswordPage() {
  const forgot = useAuthControllerForgotPassword();
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState<string | undefined>();
  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordFormSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(undefined);
    try {
      await forgot.mutateAsync({ data: values });
      setSent(true);
    } catch (error) {
      setFormError(describeError(error));
    }
  });

  return (
    <AuthLayout title="Recuperar contraseña" redirectIfSignedIn>
      {sent ? (
        <Alert tone="success">
          Si el correo está registrado, recibirás un enlace para elegir una
          contraseña nueva.
        </Alert>
      ) : (
        <RequiredFields schema={forgotPasswordFormSchema}>
          <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
            <TextField
              label="Correo"
              type="email"
              autoComplete="username"
              error={form.formState.errors.email?.message}
              {...form.register('email')}
            />
            {formError ? <Alert tone="error">{formError}</Alert> : null}
            <Button type="submit" disabled={forgot.isPending}>
              Enviar enlace
            </Button>
          </form>
        </RequiredFields>
      )}
      <Link to="/sign-in" className="text-sm">
        Volver a iniciar sesión
      </Link>
    </AuthLayout>
  );
}
