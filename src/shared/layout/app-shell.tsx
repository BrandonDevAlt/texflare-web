import { Outlet, useRouterState } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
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

/**
 * The sidebar primitive stores its state in this cookie. The default is the
 * compact icon rail; expanding it is a preference that persists.
 */
function readOpen(): boolean {
  return document.cookie.split('; ').includes('sidebar_state=true');
}

export function AppShell({ navItems }: { navItems: readonly NavItem[] }) {
  const session = useSession();
  const items = visibleNavItems(navItems, session.user);
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);

  // After navigating, move focus to the content so keyboard and screen-reader
  // users start at the top of the new screen instead of in the menu.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    main.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <SidebarProvider defaultOpen={readOpen()}>
      <a
        href="#contenido"
        className="sr-only z-50 rounded-md bg-card px-4 py-2 text-sm font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Saltar al contenido
      </a>
      <AppSidebar items={items} />
      <SidebarInset className="min-w-0">
        <Topbar items={items} />
        <main
          id="contenido"
          ref={main}
          tabIndex={-1}
          className="mx-auto outline-none w-full max-w-[1600px] flex-1 p-4 lg:p-7"
        >
          <FadeIn key={pathname}>
            <Outlet />
          </FadeIn>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
