import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { queryKeys } from '@/shared/api/query-keys';
import { mockApi } from '@/shared/testing/mock-api';
import { renderPage, testUser } from '@/shared/testing/render';
import { SessionProvider } from './session-provider';
import { useSession } from './session-context';
import { useSignOut } from './use-sign-out';

afterEach(() => {
  vi.unstubAllGlobals();
});

function Probe() {
  const { status } = useSession();
  const { signOut } = useSignOut();
  return (
    <>
      <p>estado: {status}</p>
      <button type="button" onClick={() => void signOut()}>
        salir
      </button>
    </>
  );
}

describe('useSignOut', () => {
  it('turns the live session anonymous so /sign-in does not bounce back', async () => {
    mockApi({
      'GET /api/v1/auth/me': () => ({ body: testUser() }),
      'POST /api/v1/auth/sign-out': () => ({ status: 204 }),
    });
    const { queryClient } = renderPage(
      <SessionProvider>
        <Probe />
      </SessionProvider>,
    );

    expect(
      await screen.findByText('estado: authenticated'),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'salir' }));
    // The page unmounts on navigation; the cached session must be anonymous.
    await waitFor(() =>
      expect(queryClient.getQueryData(queryKeys.session)).toBeNull(),
    );
  });
});
