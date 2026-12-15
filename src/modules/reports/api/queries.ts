import { queryOptions } from '@tanstack/react-query';
import {
  reportsControllerInventory,
  reportsControllerOperations,
  reportsControllerProfit,
  reportsControllerSales,
} from '@/shared/api/generated/endpoints';
import {
  inventoryReportSchema,
  operationsReportSchema,
  profitReportSchema,
  salesReportSchema,
} from '@/shared/api/entities';
import { queryKeys } from '@/shared/api/query-keys';
import { parseResponse } from '@/shared/api/response-schemas';
import { rangeToQuery } from '@/shared/lib/date-range';

export function salesReportQueryOptions(range: {
  from: string;
  to: string;
  groupBy: 'day' | 'month';
}) {
  return queryOptions({
    queryKey: [...queryKeys.reports, 'sales', range],
    queryFn: async () =>
      parseResponse(
        salesReportSchema,
        await reportsControllerSales({
          ...rangeToQuery(range.from, range.to),
          groupBy: range.groupBy,
        }),
      ),
  });
}

export function profitReportQueryOptions(range: { from: string; to: string }) {
  return queryOptions({
    queryKey: [...queryKeys.reports, 'profit', range],
    queryFn: async () =>
      parseResponse(
        profitReportSchema,
        await reportsControllerProfit(rangeToQuery(range.from, range.to)),
      ),
  });
}

export function inventoryReportQueryOptions() {
  return queryOptions({
    queryKey: [...queryKeys.reports, 'inventory'],
    queryFn: async () =>
      parseResponse(inventoryReportSchema, await reportsControllerInventory()),
  });
}

export function operationsReportQueryOptions() {
  return queryOptions({
    queryKey: [...queryKeys.reports, 'operations'],
    queryFn: async () =>
      parseResponse(
        operationsReportSchema,
        await reportsControllerOperations(),
      ),
  });
}
