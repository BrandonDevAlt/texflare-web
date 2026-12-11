import { queryOptions } from '@tanstack/react-query';
import {
  deliveriesControllerCouriers,
  deliveriesControllerGet,
  deliveriesControllerList,
  ordersControllerList,
} from '@/shared/api/generated/endpoints';
import type { DeliveriesControllerListParams } from '@/shared/api/generated/models';
import {
  courierListSchema,
  deliveryPageSchema,
  deliverySchema,
  orderPageSchema,
} from '@/shared/api/entities';
import { queryKeys } from '@/shared/api/query-keys';
import { parseResponse } from '@/shared/api/response-schemas';

export function deliveriesQueryOptions(params: DeliveriesControllerListParams) {
  return queryOptions({
    queryKey: [...queryKeys.deliveries, 'list', params],
    queryFn: async () =>
      parseResponse(deliveryPageSchema, await deliveriesControllerList(params)),
  });
}

export function deliveryQueryOptions(id: string) {
  return queryOptions({
    queryKey: [...queryKeys.deliveries, 'detail', id],
    queryFn: async () =>
      parseResponse(deliverySchema, await deliveriesControllerGet(id)),
  });
}

export function couriersQueryOptions() {
  return queryOptions({
    queryKey: [...queryKeys.deliveries, 'couriers'],
    queryFn: async () =>
      parseResponse(courierListSchema, await deliveriesControllerCouriers()),
  });
}

/** Confirmed orders that can still get a delivery (read through the orders endpoint). */
export function deliverableOrdersQueryOptions() {
  return queryOptions({
    queryKey: [...queryKeys.orders, 'deliverable'],
    queryFn: async () =>
      parseResponse(
        orderPageSchema,
        await ordersControllerList({ status: 'confirmed', pageSize: 100 }),
      ),
  });
}
