import { queryOptions } from '@tanstack/react-query';
import {
  materialsControllerList,
  suppliersControllerGet,
  suppliersControllerList,
} from '@/shared/api/generated/endpoints';
import {
  materialPageSchema,
  supplierPageSchema,
  supplierSchema,
} from '@/shared/api/entities';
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

export function supplierQueryOptions(id: string) {
  return queryOptions({
    queryKey: [...queryKeys.suppliers, 'detail', id],
    queryFn: async () =>
      parseResponse(supplierSchema, await suppliersControllerGet(id)),
  });
}

/** Materials bought from one supplier, read through the materials endpoint (no module import). */
export function supplierMaterialsQueryOptions(supplierId: string) {
  return queryOptions({
    queryKey: [...queryKeys.materials, 'by-supplier', supplierId],
    queryFn: async () =>
      parseResponse(
        materialPageSchema,
        await materialsControllerList({ supplierId, pageSize: 50 }),
      ),
  });
}
