import {
  createRoute,
  lazyRouteComponent,
  type AnyRoute,
} from '@tanstack/react-router';
import {
  alertsSearchSchema,
  movementsSearchSchema,
  stockSearchSchema,
} from './search';

export function createInventoryRoutes(parent: AnyRoute): AnyRoute[] {
  return [
    createRoute({
      getParentRoute: () => parent,
      path: '/inventory',
      validateSearch: (search) => stockSearchSchema.parse(search),
      component: lazyRouteComponent(
        () => import('./pages/stock-page'),
        'StockPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/inventory/alerts',
      validateSearch: (search) => alertsSearchSchema.parse(search),
      component: lazyRouteComponent(
        () => import('./pages/inventory-alerts-page'),
        'InventoryAlertsPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/inventory/movements',
      validateSearch: (search) => movementsSearchSchema.parse(search),
      component: lazyRouteComponent(
        () => import('./pages/inventory-movements-page'),
        'InventoryMovementsPage',
      ),
    }),
  ];
}
