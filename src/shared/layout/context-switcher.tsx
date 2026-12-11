import { useQuery } from '@tanstack/react-query';
import { Building2 } from 'lucide-react';
import { branchesQueryOptions } from '../api/branches';
import { useSession } from '../auth/session-context';
import { useSwitchContext } from '../auth/use-switch-context';

/** Business (if the user has several) and branch selectors of the header. */
export function ContextSwitcher() {
  const { user } = useSession();
  const switchContext = useSwitchContext();
  const activeTenantId = user?.activeTenantId;
  const branches = useQuery({
    ...branchesQueryOptions({ pageSize: 100 }),
    enabled: activeTenantId !== undefined,
  });

  if (!user || activeTenantId === undefined) {
    return null;
  }

  const activeBranches = (branches.data?.data ?? []).filter(
    (branch) => branch.isActive,
  );

  return (
    <div className="flex flex-wrap items-center gap-3">
      {user.memberships.length > 1 ? (
        <label className="flex items-center gap-2">
          <Building2
            aria-hidden="true"
            className="size-4 text-muted-foreground"
          />
          <span className="sr-only">Negocio</span>
          <select
            className="h-11 rounded-[10px] border border-input bg-card px-2 text-sm font-medium"
            value={activeTenantId}
            disabled={switchContext.isPending}
            onChange={(event) =>
              switchContext.mutate({ tenantId: event.target.value })
            }
          >
            {user.memberships.map((membership) => (
              <option key={membership.tenantId} value={membership.tenantId}>
                {membership.tenantName}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <span className="flex items-center gap-2 text-sm font-semibold">
          <Building2
            aria-hidden="true"
            className="size-4 text-muted-foreground"
          />
          {user.memberships.find((item) => item.tenantId === activeTenantId)
            ?.tenantName ?? ''}
        </span>
      )}
      {activeBranches.length > 0 ? (
        <label className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Sede</span>
          <select
            className="h-11 rounded-[10px] border border-input bg-card px-2 text-sm font-medium"
            value={user.activeBranchId ?? ''}
            disabled={switchContext.isPending}
            onChange={(event) =>
              switchContext.mutate({
                tenantId: activeTenantId,
                branchId: event.target.value,
              })
            }
          >
            {user.activeBranchId === undefined ? (
              <option value="" disabled>
                Elige una sede
              </option>
            ) : null}
            {activeBranches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.name}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      {switchContext.isError ? (
        <span role="alert">No se pudo cambiar de contexto.</span>
      ) : null}
    </div>
  );
}
