import {
  createRoute,
  lazyRouteComponent,
  type AnyRoute,
} from '@tanstack/react-router';
import { reportSearchSchema } from './search';

export function createReportsRoutes(parent: AnyRoute): AnyRoute[] {
  return [
    createRoute({
      getParentRoute: () => parent,
      path: '/reports/sales',
      validateSearch: (search) => reportSearchSchema().parse(search),
      component: lazyRouteComponent(
        () => import('./pages/sales-report-page'),
        'SalesReportPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/reports/profit',
      validateSearch: (search) => reportSearchSchema().parse(search),
      component: lazyRouteComponent(
        () => import('./pages/profit-report-page'),
        'ProfitReportPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/reports/inventory',
      component: lazyRouteComponent(
        () => import('./pages/inventory-report-page'),
        'InventoryReportPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/reports/operations',
      component: lazyRouteComponent(
        () => import('./pages/operations-report-page'),
        'OperationsReportPage',
      ),
    }),
  ];
}
