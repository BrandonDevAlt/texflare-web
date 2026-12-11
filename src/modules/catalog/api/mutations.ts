import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  productsControllerCreate,
  productsControllerCreateVariant,
  productsControllerRemove,
  productsControllerUpdate,
  variantsControllerRemove,
  variantsControllerUpdate,
} from '@/shared/api/generated/endpoints';
import type {
  CreateProduct,
  CreateVariant,
  UpdateProduct,
  UpdateVariant,
} from '@/shared/api/generated/models';
import { queryKeys } from '@/shared/api/query-keys';

function useRefresh() {
  const queryClient = useQueryClient();
  // Stock rows and reports show product and variant data, so they refresh too.
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.catalog }),
      queryClient.invalidateQueries({ queryKey: queryKeys.inventory }),
    ]);
}

export function useCreateProduct() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: CreateProduct) => productsControllerCreate(input),
    onSuccess: refresh,
  });
}

export function useUpdateProduct() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: { id: string; changes: UpdateProduct }) =>
      productsControllerUpdate(input.id, input.changes),
    onSuccess: refresh,
  });
}

export function useRemoveProduct() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (id: string) => productsControllerRemove(id),
    onSuccess: refresh,
  });
}

export function useCreateVariant() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: { productId: string; variant: CreateVariant }) =>
      productsControllerCreateVariant(input.productId, input.variant),
    onSuccess: refresh,
  });
}

export function useUpdateVariant() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: { id: string; changes: UpdateVariant }) =>
      variantsControllerUpdate(input.id, input.changes),
    onSuccess: refresh,
  });
}

export function useRemoveVariant() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (id: string) => variantsControllerRemove(id),
    onSuccess: refresh,
  });
}
