import { Outlet, useRouterState } from '@tanstack/react-router';
import { canAccess } from '../auth/can';
import { useSession } from '../auth/session-context';
import type { NavItem } from '../router/app-module';
import { AppSidebar } from './app-sidebar';
import { FadeIn } from '../ui/motion';
import { SidebarInset, SidebarProvider } from '../ui/sidebar';
import { Topbar } from './topbar';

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

/** The sidebar primitive stores its state in this cookie. */
function readOpen(): boolean {
  return !document.cookie.split('; ').includes('sidebar_state=false');
}

export function AppShell({ navItems }: { navItems: readonly NavItem[] }) {
  const session = useSession();
  const items = visibleNavItems(navItems, session.user);
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  return (
    <SidebarProvider defaultOpen={readOpen()}>
      <AppSidebar items={items} />
      <SidebarInset className="min-w-0">
        <Topbar />
        <main className="mx-auto w-full max-w-[1600px] flex-1 p-4 lg:p-7">
          <FadeIn key={pathname}>
            <Outlet />
          </FadeIn>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
