import type { QueryClient } from '@tanstack/react-query';
import { queryKeys } from './query-keys';

/** Drops every cached query except the session: never mix data of two contexts. */
export function resetTenantData(queryClient: QueryClient): void {
  queryClient.removeQueries({
    predicate: (query) => query.queryKey[0] !== queryKeys.session[0],
  });
}
