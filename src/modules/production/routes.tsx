import {
  createRoute,
  lazyRouteComponent,
  type AnyRoute,
} from '@tanstack/react-router';
import { productionSearchSchema, recipesSearchSchema } from './search';

export function createProductionRoutes(parent: AnyRoute): AnyRoute[] {
  return [
    createRoute({
      getParentRoute: () => parent,
      path: '/production-orders',
      validateSearch: (search) => productionSearchSchema.parse(search),
      component: lazyRouteComponent(
        () => import('./pages/production-page'),
        'ProductionPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/production-orders/new',
      component: lazyRouteComponent(
        () => import('./pages/new-production-page'),
        'NewProductionPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/production-orders/$id',
      component: lazyRouteComponent(
        () => import('./pages/production-detail-page'),
        'ProductionDetailPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/recipes',
      validateSearch: (search) => recipesSearchSchema.parse(search),
      component: lazyRouteComponent(
        () => import('./pages/recipes-page'),
        'RecipesPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/recipes/$variantId',
      component: lazyRouteComponent(
        () => import('./pages/recipe-page'),
        'RecipePage',
      ),
    }),
  ];
}
