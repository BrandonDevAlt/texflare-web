import { queryOptions } from '@tanstack/react-query';
import { membersControllerList } from '@/shared/api/generated/endpoints';
import { queryKeys } from '@/shared/api/query-keys';
import { parseResponse } from '@/shared/api/response-schemas';
import { memberPageSchema } from './schemas';

export function membersQueryOptions(params: {
  page: number;
  pageSize: number;
}) {
  return queryOptions({
    queryKey: [...queryKeys.members, 'list', params],
    queryFn: async () =>
      parseResponse(memberPageSchema, await membersControllerList(params)),
  });
}
