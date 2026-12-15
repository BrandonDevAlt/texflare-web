import { queryOptions } from '@tanstack/react-query';
import {
  deliveriesControllerList,
  materialsControllerAlerts,
  ordersControllerList,
  reportsControllerOperations,
  reportsControllerProfit,
  reportsControllerSales,
} from '@/shared/api/generated/endpoints';
import {
  deliveryPageSchema,
  materialAlertPageSchema,
  operationsReportSchema,
  orderPageSchema,
  profitReportSchema,
  salesReportSchema,
} from '@/shared/api/entities';
import { queryKeys } from '@/shared/api/query-keys';
import { parseResponse } from '@/shared/api/response-schemas';
import { currentMonth, lastDays, rangeToQuery } from '@/shared/lib/date-range';

export const dashboardQueries = {
  operations: () =>
    queryOptions({
      queryKey: [...queryKeys.reports, 'operations'],
      queryFn: async () =>
        parseResponse(
          operationsReportSchema,
          await reportsControllerOperations(),
        ),
    }),
  materialAlerts: () =>
    queryOptions({
      queryKey: [...queryKeys.materials, 'alerts', 'dashboard'],
      queryFn: async () =>
        parseResponse(
          materialAlertPageSchema,
          await materialsControllerAlerts({ pageSize: 20 }),
        ),
    }),
  recentOrders: () =>
    queryOptions({
      queryKey: [...queryKeys.orders, 'recent'],
      queryFn: async () =>
        parseResponse(
          orderPageSchema,
          await ordersControllerList({ pageSize: 6 }),
        ),
    }),
  activeDeliveries: () =>
    queryOptions({
      queryKey: [...queryKeys.deliveries, 'active'],
      queryFn: async () =>
        parseResponse(
          deliveryPageSchema,
          await deliveriesControllerList({ pageSize: 50 }),
        ),
    }),
  monthProfit: () => {
    const range = currentMonth();
    return queryOptions({
      queryKey: [...queryKeys.reports, 'profit', range],
      queryFn: async () =>
        parseResponse(
          profitReportSchema,
          await reportsControllerProfit(rangeToQuery(range.from, range.to)),
        ),
    });
  },
  salesTrend: () => {
    const range = lastDays(30);
    return queryOptions({
      queryKey: [...queryKeys.reports, 'sales', { ...range, groupBy: 'day' }],
      queryFn: async () =>
        parseResponse(
          salesReportSchema,
          await reportsControllerSales({
            ...rangeToQuery(range.from, range.to),
            groupBy: 'day',
          }),
        ),
    });
  },
};
