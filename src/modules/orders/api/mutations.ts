import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ordersControllerCancel,
  ordersControllerConfirm,
  ordersControllerCreate,
  ordersControllerDeliver,
  ordersControllerDeliverAuthorized,
  ordersControllerExchange,
  ordersControllerPay,
  ordersControllerUpdate,
} from '@/shared/api/generated/endpoints';
import type {
  CreateExchange,
  CreateOrder,
  RegisterPayment,
  UpdateOrder,
} from '@/shared/api/generated/models';
import { queryKeys } from '@/shared/api/query-keys';

/**
 * An order touches other areas: confirming or cancelling moves stock, payments
 * and delivery feed the reports. Those areas are refreshed through cache keys.
 */
function useRefresh() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all(
      [
        queryKeys.orders,
        queryKeys.inventory,
        queryKeys.deliveries,
        queryKeys.reports,
        queryKeys.customers,
      ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
    );
}

export function useCreateOrder() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: { order: CreateOrder; idempotencyKey: string }) =>
      ordersControllerCreate(input.order, {
        headers: { 'Idempotency-Key': input.idempotencyKey },
      }),
    onSuccess: refresh,
  });
}

export function useUpdateOrder() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: { id: string; changes: UpdateOrder }) =>
      ordersControllerUpdate(input.id, input.changes),
    onSuccess: refresh,
  });
}

export function useConfirmOrder() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (id: string) => ordersControllerConfirm(id),
    onSuccess: refresh,
  });
}

export function useCancelOrder() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (id: string) => ordersControllerCancel(id),
    onSuccess: refresh,
  });
}

export function useDeliverOrder() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: { id: string; authorized: boolean }) =>
      input.authorized
        ? ordersControllerDeliverAuthorized(input.id)
        : ordersControllerDeliver(input.id),
    onSuccess: refresh,
  });
}

export function usePayOrder() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: { id: string; payment: RegisterPayment }) =>
      ordersControllerPay(input.id, input.payment),
    onSuccess: refresh,
  });
}

export function useExchangeOrder() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: { id: string; exchange: CreateExchange }) =>
      ordersControllerExchange(input.id, input.exchange),
    onSuccess: refresh,
  });
}
