import {
  createRoute,
  lazyRouteComponent,
  type AnyRoute,
} from '@tanstack/react-router';
import { productsSearchSchema, variantsSearchSchema } from './search';

export function createCatalogRoutes(parent: AnyRoute): AnyRoute[] {
  return [
    createRoute({
      getParentRoute: () => parent,
      path: '/products',
      validateSearch: (search) => productsSearchSchema.parse(search),
      component: lazyRouteComponent(
        () => import('./pages/products-page'),
        'ProductsPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/products/new',
      component: lazyRouteComponent(
        () => import('./pages/product-new-page'),
        'ProductNewPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/products/$id',
      component: lazyRouteComponent(
        () => import('./pages/product-detail-page'),
        'ProductDetailPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/variants',
      validateSearch: (search) => variantsSearchSchema.parse(search),
      component: lazyRouteComponent(
        () => import('./pages/variants-page'),
        'VariantsPage',
      ),
    }),
  ];
}
