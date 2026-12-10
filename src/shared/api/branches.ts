import { queryOptions } from '@tanstack/react-query';
import { branchesControllerList } from './generated/endpoints';
import { queryKeys } from './query-keys';
import { branchSchema, pageSchema, parseResponse } from './response-schemas';

const branchPageSchema = pageSchema(branchSchema);

/** Shared by the header selector and the branches screen (one cache entry per page). */
export function branchesQueryOptions(params: {
  page?: number;
  pageSize?: number;
}) {
  return queryOptions({
    queryKey: [...queryKeys.branches, 'list', params],
    queryFn: async () =>
      parseResponse(branchPageSchema, await branchesControllerList(params)),
  });
}
