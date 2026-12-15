import { screen } from '@testing-library/react';
import { renderPage } from '@/shared/testing/render';
import { ThemeProvider } from '@/shared/theme/theme-provider';
import { LandingPage } from './landing-page';

beforeAll(() => {
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
});

afterAll(() => {
  vi.unstubAllGlobals();
});

describe('LandingPage', () => {
  it('offers sign-in and sign-up and a single h1', async () => {
    renderPage(
      <ThemeProvider>
        <LandingPage />
      </ThemeProvider>,
      { user: null },
    );
    const signUp = await screen.findAllByRole('link', {
      name: /Crear mi negocio|Registrarse/,
    });
    expect(signUp[0]).toHaveAttribute('href', '/sign-up');
    expect(
      screen.getAllByRole('link', { name: 'Iniciar sesión' })[0],
    ).toHaveAttribute('href', '/sign-in');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });
});
