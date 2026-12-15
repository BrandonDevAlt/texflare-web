import {
  createRoute,
  lazyRouteComponent,
  type AnyRoute,
} from '@tanstack/react-router';
import {
  alertsSearchSchema,
  materialsSearchSchema,
  movementsSearchSchema,
} from './search';

export function createMaterialsRoutes(parent: AnyRoute): AnyRoute[] {
  return [
    createRoute({
      getParentRoute: () => parent,
      path: '/materials',
      validateSearch: (search) => materialsSearchSchema.parse(search),
      component: lazyRouteComponent(
        () => import('./pages/materials-page'),
        'MaterialsPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/materials/alerts',
      validateSearch: (search) => alertsSearchSchema.parse(search),
      component: lazyRouteComponent(
        () => import('./pages/material-alerts-page'),
        'MaterialAlertsPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/materials/new',
      component: lazyRouteComponent(
        () => import('./pages/material-new-page'),
        'MaterialNewPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/materials/$id',
      component: lazyRouteComponent(
        () => import('./pages/material-detail-page'),
        'MaterialDetailPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/material-movements',
      validateSearch: (search) => movementsSearchSchema.parse(search),
      component: lazyRouteComponent(
        () => import('./pages/material-movements-page'),
        'MaterialMovementsPage',
      ),
    }),
  ];
}
