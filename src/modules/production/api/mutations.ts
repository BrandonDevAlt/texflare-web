import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  productionControllerCancel,
  productionControllerComplete,
  productionControllerCreate,
  productionControllerStart,
  productionControllerUpdate,
  recipesControllerSet,
} from '@/shared/api/generated/endpoints';
import type {
  CompleteProduction,
  CreateProductionOrder,
  SetRecipe,
  UpdateProductionOrder,
} from '@/shared/api/generated/models';
import { queryKeys } from '@/shared/api/query-keys';

/** Starting consumes raw material and completing adds finished stock: both areas refresh. */
function useRefresh() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all(
      [
        queryKeys.production,
        queryKeys.materials,
        queryKeys.inventory,
        queryKeys.reports,
      ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
    );
}

export function useCreateProduction() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: CreateProductionOrder) =>
      productionControllerCreate(input),
    onSuccess: refresh,
  });
}

export function useUpdateProduction() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: { id: string; changes: UpdateProductionOrder }) =>
      productionControllerUpdate(input.id, input.changes),
    onSuccess: refresh,
  });
}

export function useStartProduction() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (id: string) => productionControllerStart(id),
    onSuccess: refresh,
  });
}

export function useCompleteProduction() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: { id: string; result: CompleteProduction }) =>
      productionControllerComplete(input.id, input.result),
    onSuccess: refresh,
  });
}

export function useCancelProduction() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (id: string) => productionControllerCancel(id),
    onSuccess: refresh,
  });
}

export function useSetRecipe() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: { variantId: string; recipe: SetRecipe }) =>
      recipesControllerSet(input.variantId, input.recipe),
    onSuccess: refresh,
  });
}
