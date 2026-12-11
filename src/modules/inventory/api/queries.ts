import { queryOptions } from '@tanstack/react-query';
import {
  inventoryControllerAlerts,
  inventoryControllerMovements,
  inventoryControllerStock,
} from '@/shared/api/generated/endpoints';
import {
  inventoryMovementPageSchema,
  stockPageSchema,
} from '@/shared/api/entities';
import { queryKeys } from '@/shared/api/query-keys';
import { parseResponse } from '@/shared/api/response-schemas';

export function stockQueryOptions(params: {
  page: number;
  pageSize: number;
  q: string;
  branchId: string;
  low?: 'true' | 'false' | undefined;
}) {
  return queryOptions({
    queryKey: [...queryKeys.inventory, 'stock', params],
    queryFn: async () =>
      parseResponse(
        stockPageSchema,
        await inventoryControllerStock({
          page: params.page,
          pageSize: params.pageSize,
          q: params.q || undefined,
          branchId: params.branchId || undefined,
          lowStock: params.low,
        }),
      ),
  });
}

export function inventoryAlertsQueryOptions(params: {
  page: number;
  pageSize: number;
}) {
  return queryOptions({
    queryKey: [...queryKeys.inventory, 'alerts', params],
    queryFn: async () =>
      parseResponse(stockPageSchema, await inventoryControllerAlerts(params)),
  });
}

export function inventoryMovementsQueryOptions(params: {
  page: number;
  pageSize: number;
  direction?: 'in' | 'out' | undefined;
}) {
  return queryOptions({
    queryKey: [...queryKeys.inventory, 'movements', params],
    queryFn: async () =>
      parseResponse(
        inventoryMovementPageSchema,
        await inventoryControllerMovements(params),
      ),
  });
}
