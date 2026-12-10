import { useQuery } from '@tanstack/react-query';
import { useMemo, type ReactNode } from 'react';
import { isApiError } from '../api/api-error';
import { authControllerMe } from '../api/generated/endpoints';
import { queryKeys } from '../api/query-keys';
import { SessionContext, type SessionState } from './session-context';
import { sessionUserSchema, type SessionUser } from './session.schema';

async function fetchSession(): Promise<SessionUser | null> {
  try {
    const response = await authControllerMe();
    return sessionUserSchema.parse(response.data);
  } catch (error) {
    if (isApiError(error) && error.status === 401) {
      return null;
    }
    throw error;
  }
}

/** Loads `GET /auth/me`: the only source of user, roles and active tenant. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const query = useQuery({
    queryKey: queryKeys.session,
    queryFn: fetchSession,
    retry: false,
    staleTime: Infinity,
  });

  const value = useMemo<SessionState>(() => {
    if (query.isPending) {
      return { status: 'loading', user: null };
    }
    if (query.isError) {
      return {
        status: 'error',
        user: null,
        retry: () => void query.refetch(),
      };
    }
    return query.data
      ? { status: 'authenticated', user: query.data }
      : { status: 'anonymous', user: null };
  }, [query]);

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}
