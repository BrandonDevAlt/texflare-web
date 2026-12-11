import { queryOptions } from '@tanstack/react-query';
import {
  customersControllerGet,
  customersControllerList,
  ordersControllerList,
} from '@/shared/api/generated/endpoints';
import {
  customerPageSchema,
  customerSchema,
  orderPageSchema,
} from '@/shared/api/entities';
import { queryKeys } from '@/shared/api/query-keys';
import { parseResponse } from '@/shared/api/response-schemas';

export function customersQueryOptions(params: {
  page: number;
  pageSize: number;
  q?: string;
}) {
  return queryOptions({
    queryKey: [...queryKeys.customers, 'list', params],
    queryFn: async () =>
      parseResponse(
        customerPageSchema,
        await customersControllerList({
          ...params,
          q: params.q ? params.q : undefined,
        }),
      ),
  });
}

export function customerQueryOptions(id: string) {
  return queryOptions({
    queryKey: [...queryKeys.customers, 'detail', id],
    queryFn: async () =>
      parseResponse(customerSchema, await customersControllerGet(id)),
  });
}

/** Orders of one customer, read through the orders endpoint (no module import). */
export function customerOrdersQueryOptions(customerId: string) {
  return queryOptions({
    queryKey: [...queryKeys.orders, 'by-customer', customerId],
    queryFn: async () =>
      parseResponse(
        orderPageSchema,
        await ordersControllerList({ customerId, pageSize: 20 }),
      ),
  });
}
