import { LogOut } from 'lucide-react';
import { roleLabels } from '../lib/labels';
import { useSession } from '../auth/session-context';
import { useSignOut } from '../auth/use-sign-out';
import { SidebarTrigger } from '../ui/sidebar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { ContextSwitcher } from './context-switcher';
import { ThemeToggle } from './theme-toggle';

function initials(email: string): string {
  return email.slice(0, 2).toUpperCase();
}

export function Topbar() {
  const session = useSession();
  const { signOut, signOutEverywhere, isPending } = useSignOut();
  const email = session.user?.email ?? '';
  const role = session.user?.isSuperadmin
    ? 'Superadmin'
    : session.user?.roles[0]
      ? roleLabels[session.user.roles[0]]
      : '';

  return (
    <header className="sticky top-0 z-20 flex print:hidden min-h-16 items-center gap-3 border-b bg-card px-4 py-2">
      <SidebarTrigger
        className="size-11 rounded-[10px] border"
        aria-label="Alternar menú"
      />
      <div className="min-w-0 flex-1">
        <ContextSwitcher />
      </div>
      <ThemeToggle />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={`Cuenta de ${email}`}
            className="flex h-11 items-center gap-2 rounded-[10px] border bg-card pr-3 pl-1.5 hover:bg-accent"
          >
            <span
              aria-hidden="true"
              className="grid size-8 place-items-center rounded-full bg-secondary text-xs font-bold text-secondary-foreground"
            >
              {initials(email)}
            </span>
            <span className="hidden flex-col text-left leading-tight lg:flex">
              <span className="max-w-40 truncate text-[13px] font-semibold">
                {email}
              </span>
              <span className="text-xs text-muted-foreground">{role}</span>
            </span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel className="px-3 py-2 text-xs text-muted-foreground">
            {email}
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="my-1 h-px bg-border" />
          <DropdownMenuItem
            disabled={isPending}
            onSelect={() => void signOut()}
          >
            <LogOut aria-hidden="true" className="size-4" />
            Cerrar sesión
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={isPending}
            onSelect={() => void signOutEverywhere()}
          >
            <LogOut aria-hidden="true" className="size-4" />
            Cerrar todas las sesiones
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
