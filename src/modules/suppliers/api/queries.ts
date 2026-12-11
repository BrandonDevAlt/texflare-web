import { queryOptions } from '@tanstack/react-query';
import { suppliersControllerList } from '@/shared/api/generated/endpoints';
import { supplierPageSchema } from '@/shared/api/entities';
import { queryKeys } from '@/shared/api/query-keys';
import { parseResponse } from '@/shared/api/response-schemas';

export function suppliersQueryOptions(params: {
  page: number;
  pageSize: number;
  q?: string;
}) {
  return queryOptions({
    queryKey: [...queryKeys.suppliers, 'list', params],
    queryFn: async () =>
      parseResponse(
        supplierPageSchema,
        await suppliersControllerList({
          ...params,
          q: params.q ? params.q : undefined,
        }),
      ),
  });
}
