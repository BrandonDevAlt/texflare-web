import { queryOptions } from '@tanstack/react-query';
import {
  materialMovementsControllerList,
  materialsControllerAlerts,
  materialsControllerGet,
  materialsControllerList,
} from '@/shared/api/generated/endpoints';
import {
  materialAlertPageSchema,
  materialDetailSchema,
  materialMovementPageSchema,
  materialPageSchema,
} from '@/shared/api/entities';
import { queryKeys } from '@/shared/api/query-keys';
import { parseResponse } from '@/shared/api/response-schemas';

export function materialsQueryOptions(params: {
  page: number;
  pageSize: number;
  q?: string;
}) {
  return queryOptions({
    queryKey: [...queryKeys.materials, 'list', params],
    queryFn: async () =>
      parseResponse(
        materialPageSchema,
        await materialsControllerList({
          ...params,
          q: params.q ? params.q : undefined,
        }),
      ),
  });
}

export function materialQueryOptions(id: string) {
  return queryOptions({
    queryKey: [...queryKeys.materials, 'detail', id],
    queryFn: async () =>
      parseResponse(materialDetailSchema, await materialsControllerGet(id)),
  });
}

export function materialAlertsQueryOptions(params: {
  page: number;
  pageSize: number;
}) {
  return queryOptions({
    queryKey: [...queryKeys.materials, 'alerts', params],
    queryFn: async () =>
      parseResponse(
        materialAlertPageSchema,
        await materialsControllerAlerts(params),
      ),
  });
}

export function materialMovementsQueryOptions(params: {
  page: number;
  pageSize: number;
  direction?: 'in' | 'out' | undefined;
  materialId?: string | undefined;
}) {
  return queryOptions({
    queryKey: [...queryKeys.materials, 'movements', params],
    queryFn: async () =>
      parseResponse(
        materialMovementPageSchema,
        await materialMovementsControllerList(params),
      ),
  });
}
