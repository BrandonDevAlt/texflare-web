import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  inventoryControllerRecord,
  inventoryControllerReverse,
} from '@/shared/api/generated/endpoints';
import type { RecordInventoryMovement } from '@/shared/api/generated/models';
import { queryKeys } from '@/shared/api/query-keys';

function useRefresh() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.inventory }),
      queryClient.invalidateQueries({ queryKey: queryKeys.reports }),
    ]);
}

export function useRecordInventoryMovement() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: RecordInventoryMovement) =>
      inventoryControllerRecord(input),
    onSuccess: refresh,
  });
}

export function useReverseInventoryMovement() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (id: string) => inventoryControllerReverse(id, {}),
    onSuccess: refresh,
  });
}
