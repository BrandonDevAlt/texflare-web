import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useAuthControllerSignOut } from '../api/generated/endpoints';

/** Ends the session and clears every cached query (no data of the old session). */
export function useSignOut() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const mutation = useAuthControllerSignOut();

  return {
    isPending: mutation.isPending,
    signOut: async () => {
      try {
        await mutation.mutateAsync();
      } finally {
        queryClient.clear();
        await navigate({ to: '/sign-in' });
      }
    },
  };
}
