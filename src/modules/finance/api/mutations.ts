import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  expensesControllerCreate,
  expensesControllerVoidExpense,
} from '@/shared/api/generated/endpoints';
import type { CreateExpense } from '@/shared/api/generated/models';
import { queryKeys } from '@/shared/api/query-keys';

function useRefresh() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all(
      [queryKeys.expenses, queryKeys.reports].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey }),
      ),
    );
}

export function useCreateExpense() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: CreateExpense) => expensesControllerCreate(input),
    onSuccess: refresh,
  });
}

/** Expenses are never deleted: voiding keeps the record out of the totals. */
export function useVoidExpense() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (id: string) => expensesControllerVoidExpense(id),
    onSuccess: refresh,
  });
}
