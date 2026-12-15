import {
  MutationCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { MotionConfig } from 'motion/react';
import { RouterProvider } from '@tanstack/react-router';
import { setUnauthorizedHandler } from './shared/api/http-client';
import { queryKeys } from './shared/api/query-keys';
import { SessionProvider } from './shared/auth/session-provider';
import { toast, Toaster } from './shared/ui/sonner';
import { ThemeProvider } from './shared/theme/theme-provider';
import { router } from './router';

const queryClient = new QueryClient({
  // Every business mutation confirms with a toast. Generated auth hooks carry a
  // `mutationKey` and `meta.silent` opts out, so sign-in/out stay quiet.
  mutationCache: new MutationCache({
    onSuccess: (_data, _variables, _context, mutation) => {
      if (mutation.options.mutationKey || mutation.meta?.silent) return;
      toast.success(
        typeof mutation.meta?.successMessage === 'string'
          ? mutation.meta.successMessage
          : 'Cambios guardados',
      );
    },
  }),
  defaultOptions: { queries: { refetchOnWindowFocus: false } },
});

// A 401 from any endpoint means the session is gone: drop it so the guard
// sends the user to login. The session query itself handles its own 401.
setUnauthorizedHandler(() => {
  queryClient.setQueryData(queryKeys.session, null);
});

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <SessionProvider>
            <RouterProvider router={router} />
            <Toaster />
          </SessionProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
