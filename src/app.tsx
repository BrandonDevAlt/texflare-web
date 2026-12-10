import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { setUnauthorizedHandler } from './shared/api/http-client';
import { queryKeys } from './shared/api/query-keys';
import { SessionProvider } from './shared/auth/session-provider';
import { router } from './router';

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false } },
});

// A 401 from any endpoint means the session is gone: drop it so the guard
// sends the user to login. The session query itself handles its own 401.
setUnauthorizedHandler(() => {
  queryClient.setQueryData(queryKeys.session, null);
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <RouterProvider router={router} />
      </SessionProvider>
    </QueryClientProvider>
  );
}
