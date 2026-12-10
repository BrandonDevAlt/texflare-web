import { Link, Outlet } from '@tanstack/react-router';
import { canAccess } from '../auth/can';
import { useSession } from '../auth/session-context';
import { useSignOut } from '../auth/use-sign-out';
import { env } from '../config/env';
import type { NavItem } from '../router/app-module';
import { Button } from '../ui/button';
import { ContextSwitcher } from './context-switcher';

export function visibleNavItems(
  items: readonly NavItem[],
  user: Parameters<typeof canAccess>[0],
): NavItem[] {
  return items
    .filter((item) =>
      item.superadminOnly
        ? user?.isSuperadmin === true
        : canAccess(user, item.roles),
    )
    .sort((a, b) => a.order - b.order);
}

export function AppShell({ navItems }: { navItems: readonly NavItem[] }) {
  const session = useSession();
  const { signOut, signOutEverywhere, isPending } = useSignOut();
  const items = visibleNavItems(navItems, session.user);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b px-4 py-3">
        <strong>{env.VITE_APP_NAME}</strong>
        <div className="flex items-center gap-3 text-sm">
          <ContextSwitcher />
          <span>{session.user?.email}</span>
          <Button
            variant="secondary"
            disabled={isPending}
            onClick={() => void signOut()}
          >
            Cerrar sesión
          </Button>
          <Button
            variant="secondary"
            disabled={isPending}
            onClick={() => void signOutEverywhere()}
          >
            Cerrar todas las sesiones
          </Button>
        </div>
      </header>
      <div className="flex flex-1">
        <nav aria-label="Principal" className="w-48 border-r p-4">
          <ul className="flex flex-col gap-2">
            {items.map((item) => (
              <li key={item.to}>
                <Link to={item.to}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
