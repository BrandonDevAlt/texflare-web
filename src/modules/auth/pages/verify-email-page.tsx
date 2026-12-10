import { Link, useSearch } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import { describeError } from '@/shared/api/error-message';
import { useAuthControllerVerifyEmail } from '@/shared/api/generated/endpoints';
import { Alert } from '@/shared/ui/alert';
import { AuthLayout } from '../components/auth-layout';

/** The token is single-use: it is sent once, even with StrictMode's double effect. */
export function VerifyEmailPage() {
  const search: { token?: unknown } = useSearch({ strict: false });
  const token = typeof search.token === 'string' ? search.token : '';
  const verify = useAuthControllerVerifyEmail();
  const started = useRef(false);

  useEffect(() => {
    if (token !== '' && !started.current) {
      started.current = true;
      verify.mutate({ data: { token } });
    }
  }, [token, verify]);

  return (
    <AuthLayout title="Verificación de correo">
      {token === '' ? (
        <Alert tone="error">El enlace no es válido.</Alert>
      ) : verify.isSuccess ? (
        <>
          <Alert tone="success">Tu correo quedó verificado.</Alert>
          <Link to="/sign-in">Iniciar sesión</Link>
        </>
      ) : verify.isError ? (
        <Alert tone="error">
          {describeError(verify.error, {
            400: 'El enlace no es válido o ya venció. Si ya verificaste tu correo, inicia sesión.',
          })}
        </Alert>
      ) : (
        <p role="status">Verificando…</p>
      )}
      {token === '' || verify.isError ? (
        <Link to="/sign-in">Ir a iniciar sesión</Link>
      ) : null}
    </AuthLayout>
  );
}
