import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { authControllerSwitchTenant } from '../api/generated/endpoints';
import { queryKeys } from '../api/query-keys';
import { parseResponse } from '../api/response-schemas';
import { resetTenantData } from '../api/reset-tenant-data';
import { sessionUserSchema } from './session.schema';

/**
 * Changes the active business and/or branch (`POST /auth/switch-tenant`).
 * The tenant comes from the session, never from the URL or a body field of a
 * business request. Afterwards nothing of the previous context stays cached.
 */
export function useSwitchContext() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    meta: { silent: true },
    mutationFn: async (target: { tenantId: string; branchId?: string }) =>
      parseResponse(
        sessionUserSchema,
        await authControllerSwitchTenant(target),
      ),
    onSuccess: async (user) => {
      resetTenantData(queryClient);
      queryClient.setQueryData(queryKeys.session, user);
      await navigate({ to: '/' });
    },
  });
}
