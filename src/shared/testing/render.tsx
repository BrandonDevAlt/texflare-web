import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { SessionContext, type SessionState } from '../auth/session-context';
import type { SessionUser } from '../auth/session.schema';

export function testUser(overrides: Partial<SessionUser> = {}): SessionUser {
  return {
    id: 'user-1',
    email: 'owner@norte.demo',
    emailVerified: true,
    isSuperadmin: false,
    memberships: [
      {
        tenantId: 'tenant-1',
        tenantName: 'Deportes Norte',
        roles: ['owner'],
        isOwner: true,
        defaultBranchId: 'branch-1',
      },
    ],
    activeTenantId: 'tenant-1',
    activeBranchId: 'branch-1',
    roles: ['owner'],
    ...overrides,
  };
}

interface RenderPageOptions {
  /** URL to open, for example `/reset-password?token=abc`. */
  url?: string;
  /** Path pattern of the route that renders the page. */
  path?: string;
  validateSearch?: (search: Record<string, unknown>) => unknown;
  /** `null` renders as anonymous. */
  user?: SessionUser | null;
}

/** Renders a page inside a memory router, a QueryClient and a fixed session. */
export function renderPage(page: ReactNode, options: RenderPageOptions = {}) {
  const { url = '/', path = '/', validateSearch, user = testUser() } = options;
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const session: SessionState = user
    ? { status: 'authenticated', user }
    : { status: 'anonymous', user: null };

  const rootRoute = createRootRoute({ component: Outlet });
  const pageRoute = createRoute({
    getParentRoute: () => rootRoute,
    path,
    ...(validateSearch ? { validateSearch } : {}),
    component: () => page,
  });
  const router = createRouter({
    routeTree: rootRoute.addChildren([pageRoute]),
    history: createMemoryHistory({ initialEntries: [url] }),
  });

  const result = render(
    <QueryClientProvider client={queryClient}>
      <SessionContext.Provider value={session}>
        <RouterProvider router={router} />
      </SessionContext.Provider>
    </QueryClientProvider>,
  );
  return { ...result, router, queryClient };
}
