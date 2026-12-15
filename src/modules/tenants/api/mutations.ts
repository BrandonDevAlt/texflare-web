import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  adminTenantsControllerCreate,
  branchesControllerCreate,
  branchesControllerDeactivate,
  branchesControllerUpdate,
  membersControllerAdd,
  membersControllerSetRoles,
} from '@/shared/api/generated/endpoints';
import type {
  AddMember,
  CreateBranch,
  CreateTenant,
  SetMemberRolesRolesItem,
  UpdateBranch,
} from '@/shared/api/generated/models';
import { queryKeys } from '@/shared/api/query-keys';
import { parseResponse } from '@/shared/api/response-schemas';
import { addedMemberSchema } from './schemas';

export function useCreateBranch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateBranch) => branchesControllerCreate(input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.branches }),
  });
}

export function useUpdateBranch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; changes: UpdateBranch }) =>
      branchesControllerUpdate(input.id, input.changes),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.branches }),
  });
}

export function useDeactivateBranch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => branchesControllerDeactivate(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.branches }),
  });
}

export function useAddMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: AddMember) =>
      parseResponse(addedMemberSchema, await membersControllerAdd(input)),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.members }),
  });
}

export function useSetMemberRoles() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; roles: SetMemberRolesRolesItem[] }) =>
      membersControllerSetRoles(input.id, { roles: input.roles }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.members }),
  });
}

export function useCreateTenant() {
  return useMutation({
    mutationFn: (input: CreateTenant) => adminTenantsControllerCreate(input),
  });
}
