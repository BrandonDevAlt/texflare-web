import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  materialMovementsControllerRecord,
  materialMovementsControllerReverse,
  materialsControllerCreate,
  materialsControllerRemove,
  materialsControllerUpdate,
} from '@/shared/api/generated/endpoints';
import type {
  CreateMaterial,
  RecordMaterialMovement,
  UpdateMaterial,
} from '@/shared/api/generated/models';
import { queryKeys } from '@/shared/api/query-keys';

function useRefresh() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.materials }),
      queryClient.invalidateQueries({ queryKey: queryKeys.reports }),
    ]);
}

export function useCreateMaterial() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: CreateMaterial) => materialsControllerCreate(input),
    onSuccess: refresh,
  });
}

export function useUpdateMaterial() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: { id: string; changes: UpdateMaterial }) =>
      materialsControllerUpdate(input.id, input.changes),
    onSuccess: refresh,
  });
}

export function useRemoveMaterial() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (id: string) => materialsControllerRemove(id),
    onSuccess: refresh,
  });
}

export function useRecordMaterialMovement() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: RecordMaterialMovement) =>
      materialMovementsControllerRecord(input),
    onSuccess: refresh,
  });
}

export function useReverseMaterialMovement() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (id: string) => materialMovementsControllerReverse(id, {}),
    onSuccess: refresh,
  });
}
