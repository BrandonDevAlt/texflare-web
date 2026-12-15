import { useQuery } from '@tanstack/react-query';
import { Building2, ChevronsUpDown, MapPin } from 'lucide-react';
import { branchesQueryOptions } from '../api/branches';
import { useSession } from '../auth/session-context';
import { useSwitchContext } from '../auth/use-switch-context';
import {
  DropdownMenu,
  DropdownMenuCheckItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';

const GROUP_LABEL =
  'px-3 py-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase';

/**
 * One control for "where am I working": the business and the branch, shown
 * together and changed from the same menu. The business section only appears
 * when the user belongs to several.
 */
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
  const tenantName =
    user.memberships.find((item) => item.tenantId === activeTenantId)
      ?.tenantName ?? '';
  const branchName = activeBranches.find(
    (branch) => branch.id === user.activeBranchId,
  )?.name;
  const severalBusinesses = user.memberships.length > 1;
  const canChange = severalBusinesses || activeBranches.length > 1;

  const label = (
    <span className="flex min-w-0 items-center gap-2.5">
      <Building2
        aria-hidden="true"
        className="size-4 shrink-0 text-muted-foreground"
      />
      <span className="flex min-w-0 flex-col text-left leading-tight">
        <span className="truncate text-[13px] font-semibold">{tenantName}</span>
        {branchName ? (
          <span className="flex items-center gap-1 truncate text-xs text-muted-foreground">
            <MapPin aria-hidden="true" className="size-3 shrink-0" />
            {branchName}
          </span>
        ) : null}
      </span>
    </span>
  );

  if (!canChange) {
    return <div className="flex h-11 items-center px-2">{label}</div>;
  }

  return (
    <div className="flex items-center gap-3">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={`Negocio y sede: ${tenantName}${branchName ? `, ${branchName}` : ''}`}
            disabled={switchContext.isPending}
            className="flex h-11 max-w-64 items-center gap-2 rounded-md border bg-card px-3 hover:bg-accent disabled:opacity-60"
          >
            {label}
            <ChevronsUpDown
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground"
            />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="min-w-64">
          {severalBusinesses ? (
            <>
              <DropdownMenuLabel className={GROUP_LABEL}>
                Negocio
              </DropdownMenuLabel>
              {user.memberships.map((membership) => (
                <DropdownMenuCheckItem
                  key={membership.tenantId}
                  checked={membership.tenantId === activeTenantId}
                  onSelect={() =>
                    membership.tenantId === activeTenantId ||
                    switchContext.mutate({ tenantId: membership.tenantId })
                  }
                >
                  {membership.tenantName}
                </DropdownMenuCheckItem>
              ))}
              <DropdownMenuSeparator className="my-1 h-px bg-border" />
            </>
          ) : null}
          <DropdownMenuLabel className={GROUP_LABEL}>Sede</DropdownMenuLabel>
          {activeBranches.map((branch) => (
            <DropdownMenuCheckItem
              key={branch.id}
              checked={branch.id === user.activeBranchId}
              onSelect={() =>
                switchContext.mutate({
                  tenantId: activeTenantId,
                  branchId: branch.id,
                })
              }
            >
              {branch.name}
            </DropdownMenuCheckItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {switchContext.isError ? (
        <span role="alert" className="text-sm text-destructive">
          No se pudo cambiar de contexto.
        </span>
      ) : null}
    </div>
  );
}
