import { queryOptions } from '@tanstack/react-query';
import { expensesControllerList } from '@/shared/api/generated/endpoints';
import type { ExpensesControllerListParams } from '@/shared/api/generated/models';
import { expensePageSchema } from '@/shared/api/entities';
import { queryKeys } from '@/shared/api/query-keys';
import { parseResponse } from '@/shared/api/response-schemas';

export function expensesQueryOptions(params: ExpensesControllerListParams) {
  return queryOptions({
    queryKey: [...queryKeys.expenses, 'list', params],
    queryFn: async () =>
      parseResponse(expensePageSchema, await expensesControllerList(params)),
  });
}
