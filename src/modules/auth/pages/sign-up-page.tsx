import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import { useAuthControllerSignUp } from '@/shared/api/generated/endpoints';
import { applyServerErrors } from '@/shared/forms/apply-server-errors';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { PasswordField } from '@/shared/ui/password-field';
import { TextField } from '@/shared/ui/text-field';
import { AuthLayout } from '../components/auth-layout';
import {
  signUpFormSchema,
  type SignUpFormValues,
} from '../forms/sign-up.schema';
import { RequiredFields } from '@/shared/forms/required-fields';

const fields = [
  'email',
  'password',
  'businessName',
  'branchName',
  'branchAddress',
] as const;

export function SignUpPage() {
  const signUp = useAuthControllerSignUp();
  const [formError, setFormError] = useState<string | undefined>();
  const [registeredEmail, setRegisteredEmail] = useState<string | undefined>();
  const form = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpFormSchema),
    defaultValues: {
      email: '',
      password: '',
      businessName: '',
      branchName: '',
      branchAddress: '',
    },
  });
  const errors = form.formState.errors;

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(undefined);
    const { branchAddress, ...rest } = values;
    try {
      await signUp.mutateAsync({
        data: branchAddress === '' ? rest : { ...rest, branchAddress },
      });
      setRegisteredEmail(values.email);
    } catch (error) {
      if (!applyServerErrors(error, fields, form.setError)) {
        setFormError(describeError(error));
      }
    }
  });

  if (registeredEmail) {
    return (
      <AuthLayout title="Revisa tu correo">
        <Alert tone="success">
          Si el correo {registeredEmail} puede registrarse, te enviamos un
          enlace para verificarlo. Verifícalo para poder iniciar sesión.
        </Alert>
        <Link to="/sign-in">Ir a iniciar sesión</Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Registra tu negocio" redirectIfSignedIn>
      <RequiredFields schema={signUpFormSchema}>
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <TextField
            label="Correo"
            type="email"
            autoComplete="username"
            error={errors.email?.message}
            {...form.register('email')}
          />
          <PasswordField
            label="Contraseña (mínimo 12 caracteres)"
            autoComplete="new-password"
            error={errors.password?.message}
            {...form.register('password')}
          />
          <TextField
            label="Nombre del negocio"
            error={errors.businessName?.message}
            {...form.register('businessName')}
          />
          <TextField
            label="Nombre de la primera sede"
            error={errors.branchName?.message}
            {...form.register('branchName')}
          />
          <TextField
            label="Dirección de la sede (opcional)"
            error={errors.branchAddress?.message}
            {...form.register('branchAddress')}
          />
          {formError ? <Alert tone="error">{formError}</Alert> : null}
          <Button type="submit" disabled={signUp.isPending}>
            Crear cuenta
          </Button>
        </form>
      </RequiredFields>
      <Link to="/sign-in" className="text-sm">
        Ya tengo una cuenta
      </Link>
    </AuthLayout>
  );
}
