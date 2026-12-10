import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { apiError, mockApi } from '@/shared/testing/mock-api';
import { renderPage } from '@/shared/testing/render';
import { ForgotPasswordPage } from './forgot-password-page';
import { ResetPasswordPage } from './reset-password-page';
import { SignInPage } from './sign-in-page';
import { SignUpPage } from './sign-up-page';
import { VerifyEmailPage } from './verify-email-page';

afterEach(() => {
  vi.unstubAllGlobals();
});

const tokenSearch = (search: Record<string, unknown>) => ({
  token: typeof search.token === 'string' ? search.token : undefined,
});

describe('SignUpPage', () => {
  it('sends the business data and asks to check the email', async () => {
    const calls = mockApi({
      'POST /api/v1/auth/sign-up': () => ({ status: 201, body: {} }),
    });
    const user = userEvent.setup();
    renderPage(<SignUpPage />, {
      path: '/sign-up',
      url: '/sign-up',
      user: null,
    });

    await user.type(
      await screen.findByLabelText('Correo'),
      'maria@negocio.com',
    );
    await user.type(screen.getByLabelText(/Contraseña/), 'una-clave-larga-123');
    await user.type(screen.getByLabelText('Nombre del negocio'), 'Ropa Norte');
    await user.type(
      screen.getByLabelText('Nombre de la primera sede'),
      'Taller Central',
    );
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(
      await screen.findByText(/te enviamos un enlace/),
    ).toBeInTheDocument();
    expect(calls[0]?.body).toEqual({
      email: 'maria@negocio.com',
      password: 'una-clave-larga-123',
      businessName: 'Ropa Norte',
      branchName: 'Taller Central',
    });
  });

  it('does not call the API when the password is too short', async () => {
    const calls = mockApi({});
    const user = userEvent.setup();
    renderPage(<SignUpPage />, {
      path: '/sign-up',
      url: '/sign-up',
      user: null,
    });

    await user.type(
      await screen.findByLabelText('Correo'),
      'maria@negocio.com',
    );
    await user.type(screen.getByLabelText(/Contraseña/), 'corta');
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(
      await screen.findByText(
        'La contraseña debe tener al menos 12 caracteres',
      ),
    ).toBeInTheDocument();
    expect(calls).toHaveLength(0);
  });
});

describe('SignInPage', () => {
  it('tells the user to verify the email on 403', async () => {
    mockApi({
      'POST /api/v1/auth/sign-in': () => ({
        status: 403,
        body: apiError('FORBIDDEN', 'Debes verificar tu correo'),
      }),
    });
    const user = userEvent.setup();
    renderPage(<SignInPage />, {
      path: '/sign-in',
      url: '/sign-in',
      user: null,
    });

    await user.type(await screen.findByLabelText('Correo'), 'a@b.co');
    await user.type(screen.getByLabelText('Contraseña'), 'x');
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Verifica tu correo antes de iniciar sesión',
    );
  });
});

describe('VerifyEmailPage', () => {
  it('verifies the token once and offers to sign in', async () => {
    const calls = mockApi({
      'POST /api/v1/auth/verify-email': () => ({
        body: { email: 'a@b.co', emailVerified: true },
      }),
    });
    renderPage(<VerifyEmailPage />, {
      path: '/verify-email',
      url: '/verify-email?token=abc',
      validateSearch: tokenSearch,
      user: null,
    });

    expect(
      await screen.findByText('Tu correo quedó verificado.'),
    ).toBeInTheDocument();
    expect(
      calls.filter((call) => call.path.endsWith('verify-email')),
    ).toHaveLength(1);
    expect(calls[0]?.body).toEqual({ token: 'abc' });
  });

  it('shows an error for an invalid or expired token', async () => {
    mockApi({
      'POST /api/v1/auth/verify-email': () => ({
        status: 400,
        body: apiError('BAD_REQUEST', 'Token inválido'),
      }),
    });
    renderPage(<VerifyEmailPage />, {
      path: '/verify-email',
      url: '/verify-email?token=bad',
      validateSearch: tokenSearch,
      user: null,
    });

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El enlace no es válido o ya venció',
    );
  });

  it('rejects a link without token without calling the API', async () => {
    const calls = mockApi({});
    renderPage(<VerifyEmailPage />, {
      path: '/verify-email',
      url: '/verify-email',
      validateSearch: tokenSearch,
      user: null,
    });
    expect(await screen.findByRole('alert')).toHaveTextContent('no es válido');
    expect(calls).toHaveLength(0);
  });
});

describe('ForgotPasswordPage', () => {
  it('shows the same neutral message whatever the email', async () => {
    mockApi({ 'POST /api/v1/auth/password/forgot': () => ({ status: 204 }) });
    const user = userEvent.setup();
    renderPage(<ForgotPasswordPage />, {
      path: '/forgot-password',
      url: '/forgot-password',
      user: null,
    });

    await user.type(await screen.findByLabelText('Correo'), 'nadie@x.co');
    await user.click(screen.getByRole('button', { name: 'Enviar enlace' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Si el correo está registrado',
    );
  });
});

describe('ResetPasswordPage', () => {
  it('sends token and new password', async () => {
    const calls = mockApi({
      'POST /api/v1/auth/password/reset': () => ({ status: 204 }),
    });
    const user = userEvent.setup();
    renderPage(<ResetPasswordPage />, {
      path: '/reset-password',
      url: '/reset-password?token=tok',
      validateSearch: tokenSearch,
      user: null,
    });

    await user.type(
      await screen.findByLabelText(/Contraseña nueva/),
      'una-clave-larga-123',
    );
    await user.type(
      screen.getByLabelText('Repite la contraseña'),
      'una-clave-larga-123',
    );
    await user.click(
      screen.getByRole('button', { name: 'Cambiar contraseña' }),
    );

    await waitFor(() => expect(calls).toHaveLength(1));
    expect(calls[0]?.body).toEqual({
      token: 'tok',
      password: 'una-clave-larga-123',
    });
    expect(await screen.findByText(/Tu contraseña cambió/)).toBeInTheDocument();
  });

  it('blocks mismatching passwords', async () => {
    const calls = mockApi({});
    const user = userEvent.setup();
    renderPage(<ResetPasswordPage />, {
      path: '/reset-password',
      url: '/reset-password?token=tok',
      validateSearch: tokenSearch,
      user: null,
    });

    await user.type(
      await screen.findByLabelText(/Contraseña nueva/),
      'una-clave-larga-123',
    );
    await user.type(
      screen.getByLabelText('Repite la contraseña'),
      'otra-clave-larga-123',
    );
    await user.click(
      screen.getByRole('button', { name: 'Cambiar contraseña' }),
    );

    expect(
      await screen.findByText('Las contraseñas no coinciden'),
    ).toBeInTheDocument();
    expect(calls).toHaveLength(0);
  });
});
