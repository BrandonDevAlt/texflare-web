import { queryOptions } from '@tanstack/react-query';
import {
  ordersControllerGet,
  ordersControllerList,
  ordersControllerReceipt,
} from '@/shared/api/generated/endpoints';
import type { OrdersControllerListParams } from '@/shared/api/generated/models';
import {
  orderDetailSchema,
  orderPageSchema,
  receiptSchema,
} from '@/shared/api/entities';
import { queryKeys } from '@/shared/api/query-keys';
import { parseResponse } from '@/shared/api/response-schemas';

export function ordersQueryOptions(params: OrdersControllerListParams) {
  return queryOptions({
    queryKey: [...queryKeys.orders, 'list', params],
    queryFn: async () =>
      parseResponse(orderPageSchema, await ordersControllerList(params)),
  });
}

export function orderQueryOptions(id: string) {
  return queryOptions({
    queryKey: [...queryKeys.orders, 'detail', id],
    queryFn: async () =>
      parseResponse(orderDetailSchema, await ordersControllerGet(id)),
  });
}

export function receiptQueryOptions(id: string) {
  return queryOptions({
    queryKey: [...queryKeys.orders, 'receipt', id],
    queryFn: async () =>
      parseResponse(receiptSchema, await ordersControllerReceipt(id)),
  });
}
