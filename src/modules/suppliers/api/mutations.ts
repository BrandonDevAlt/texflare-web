import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  suppliersControllerCreate,
  suppliersControllerRemove,
  suppliersControllerUpdate,
} from '@/shared/api/generated/endpoints';
import type {
  CreateSupplier,
  UpdateSupplier,
} from '@/shared/api/generated/models';
import { queryKeys } from '@/shared/api/query-keys';

function useInvalidate() {
  const queryClient = useQueryClient();
  // Materials reference their supplier, so they refresh too.
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.suppliers }),
      queryClient.invalidateQueries({ queryKey: queryKeys.materials }),
    ]);
}

export function useCreateSupplier() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (input: CreateSupplier) => suppliersControllerCreate(input),
    onSuccess: invalidate,
  });
}

export function useUpdateSupplier() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (input: { id: string; changes: UpdateSupplier }) =>
      suppliersControllerUpdate(input.id, input.changes),
    onSuccess: invalidate,
  });
}

export function useRemoveSupplier() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (id: string) => suppliersControllerRemove(id),
    onSuccess: invalidate,
  });
}
