import {
  createRoute,
  lazyRouteComponent,
  type AnyRoute,
} from '@tanstack/react-router';
import { suppliersSearchSchema } from './search';

export function createSuppliersRoutes(parent: AnyRoute): AnyRoute[] {
  return [
    createRoute({
      getParentRoute: () => parent,
      path: '/suppliers',
      validateSearch: (search) => suppliersSearchSchema.parse(search),
      component: lazyRouteComponent(
        () => import('./pages/suppliers-page'),
        'SuppliersPage',
      ),
    }),
  ];
}
