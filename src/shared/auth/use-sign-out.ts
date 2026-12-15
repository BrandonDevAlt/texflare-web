import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { queryKeys } from '../api/query-keys';
import {
  useAuthControllerSignOut,
  useAuthControllerSignOutEverywhere,
} from '../api/generated/endpoints';

/** Ends the session and clears every cached query (no data of the old session). */
export function useSignOut() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const current = useAuthControllerSignOut();
  const everywhere = useAuthControllerSignOutEverywhere();

  async function finish(run: () => Promise<unknown>) {
    try {
      await run();
    } finally {
      // Drop every cached query except the session, which becomes anonymous:
      // clear() left the mounted session observer holding the old user, so
      // /sign-in saw a signed-in user and bounced back to the dashboard.
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== queryKeys.session[0],
      });
      queryClient.setQueryData(queryKeys.session, null);
      await navigate({ to: '/sign-in' });
    }
  }

  return {
    isPending: current.isPending || everywhere.isPending,
    signOut: () => finish(() => current.mutateAsync()),
    signOutEverywhere: () => finish(() => everywhere.mutateAsync()),
  };
}
