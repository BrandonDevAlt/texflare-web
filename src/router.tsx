import { lazy } from 'react';
import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
} from '@tanstack/react-router';
import { RoutePending } from './shared/ui/app-splash';
import { authModule } from './modules/auth';
import { catalogModule } from './modules/catalog';
import { customersModule } from './modules/customers';
import { dashboardModule } from './modules/dashboard';
import { deliveriesModule } from './modules/deliveries';
import { financeModule } from './modules/finance';
import { inventoryModule } from './modules/inventory';
import { materialsModule } from './modules/materials';
import { onboardingModule } from './modules/onboarding';
import { ordersModule } from './modules/orders';
import { productionModule } from './modules/production';
import { reportsModule } from './modules/reports';
import { suppliersModule } from './modules/suppliers';
import { tenantsModule } from './modules/tenants';
import { ProtectedLayout } from './shared/layout/protected-layout';
import type { AppModule } from './shared/router/app-module';

/** The only file that joins modules. Add new modules to this list. */
const modules: readonly AppModule[] = [
  authModule,
  dashboardModule,
  onboardingModule,
  materialsModule,
  productionModule,
  catalogModule,
  inventoryModule,
  customersModule,
  ordersModule,
  deliveriesModule,
  financeModule,
  reportsModule,
  suppliersModule,
  tenantsModule,
];

/** Visitors who open `/` see the landing page; signed-in users get the dashboard. */
const LandingPage = lazy(() =>
  import('./modules/landing/pages/landing-page').then((module) => ({
    default: module.LandingPage,
  })),
);

const navItems = modules.flatMap((module) => module.navItems ?? []);

const rootRoute = createRootRoute({ component: Outlet });

const protectedRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'protected',
  component: () => (
    <ProtectedLayout navItems={navItems} publicHome={<LandingPage />} />
  ),
});

const routeTree = rootRoute.addChildren([
  ...modules.flatMap((module) => module.createPublicRoutes?.(rootRoute) ?? []),
  protectedRoute.addChildren(
    modules.flatMap(
      (module) => module.createProtectedRoutes?.(protectedRoute) ?? [],
    ),
  ),
]);

export const router = createRouter({
  routeTree,
  defaultPendingComponent: RoutePending,
});
