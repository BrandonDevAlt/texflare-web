import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  customersControllerCreate,
  customersControllerRemove,
  customersControllerUpdate,
} from '@/shared/api/generated/endpoints';
import type {
  CreateCustomer,
  UpdateCustomer,
} from '@/shared/api/generated/models';
import { queryKeys } from '@/shared/api/query-keys';

function useRefresh() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.customers }),
      queryClient.invalidateQueries({ queryKey: queryKeys.orders }),
    ]);
}

export function useCreateCustomer() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: CreateCustomer) => customersControllerCreate(input),
    onSuccess: refresh,
  });
}

export function useUpdateCustomer() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: { id: string; changes: UpdateCustomer }) =>
      customersControllerUpdate(input.id, input.changes),
    onSuccess: refresh,
  });
}

export function useRemoveCustomer() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (id: string) => customersControllerRemove(id),
    onSuccess: refresh,
  });
}
