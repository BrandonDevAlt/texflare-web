import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
} from '@tanstack/react-router';
import { authModule } from './modules/auth';
import { dashboardModule } from './modules/dashboard';
import { tenantsModule } from './modules/tenants';
import { ProtectedLayout } from './shared/layout/protected-layout';
import type { AppModule } from './shared/router/app-module';

/** The only file that joins modules. Add new modules to this list. */
const modules: readonly AppModule[] = [
  authModule,
  dashboardModule,
  tenantsModule,
];

const navItems = modules.flatMap((module) => module.navItems ?? []);

const rootRoute = createRootRoute({ component: Outlet });

const protectedRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'protected',
  component: () => <ProtectedLayout navItems={navItems} />,
});

const routeTree = rootRoute.addChildren([
  ...modules.flatMap((module) => module.createPublicRoutes?.(rootRoute) ?? []),
  protectedRoute.addChildren(
    modules.flatMap(
      (module) => module.createProtectedRoutes?.(protectedRoute) ?? [],
    ),
  ),
]);

export const router = createRouter({ routeTree });
