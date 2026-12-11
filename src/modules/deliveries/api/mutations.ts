import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  deliveriesControllerCancel,
  deliveriesControllerConfirm,
  deliveriesControllerCreate,
  deliveriesControllerDispatch,
  deliveriesControllerDispatchAuthorized,
  deliveriesControllerFail,
  deliveriesControllerUpdate,
} from '@/shared/api/generated/endpoints';
import type {
  ConfirmReception,
  CreateDelivery,
  FailDelivery,
  UpdateDelivery,
} from '@/shared/api/generated/models';
import { queryKeys } from '@/shared/api/query-keys';

/** Confirming a delivery closes the order, so orders and reports refresh too. */
function useRefresh() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all(
      [queryKeys.deliveries, queryKeys.orders, queryKeys.reports].map(
        (queryKey) => queryClient.invalidateQueries({ queryKey }),
      ),
    );
}

export function useCreateDelivery() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: CreateDelivery) => deliveriesControllerCreate(input),
    onSuccess: refresh,
  });
}

export function useUpdateDelivery() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: { id: string; changes: UpdateDelivery }) =>
      deliveriesControllerUpdate(input.id, input.changes),
    onSuccess: refresh,
  });
}

export function useDispatchDelivery() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: { id: string; authorized: boolean }) =>
      input.authorized
        ? deliveriesControllerDispatchAuthorized(input.id)
        : deliveriesControllerDispatch(input.id),
    onSuccess: refresh,
  });
}

export function useConfirmDelivery() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: { id: string; reception: ConfirmReception }) =>
      deliveriesControllerConfirm(input.id, input.reception),
    onSuccess: refresh,
  });
}

export function useFailDelivery() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: { id: string; failure: FailDelivery }) =>
      deliveriesControllerFail(input.id, input.failure),
    onSuccess: refresh,
  });
}

export function useCancelDelivery() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (id: string) => deliveriesControllerCancel(id),
    onSuccess: refresh,
  });
}
