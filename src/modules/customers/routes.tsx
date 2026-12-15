import {
  createRoute,
  lazyRouteComponent,
  type AnyRoute,
} from '@tanstack/react-router';
import { customersSearchSchema } from './search';

export function createCustomersRoutes(parent: AnyRoute): AnyRoute[] {
  return [
    createRoute({
      getParentRoute: () => parent,
      path: '/customers',
      validateSearch: (search) => customersSearchSchema.parse(search),
      component: lazyRouteComponent(
        () => import('./pages/customers-page'),
        'CustomersPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/customers/new',
      component: lazyRouteComponent(
        () => import('./pages/customer-new-page'),
        'CustomerNewPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/customers/$id',
      component: lazyRouteComponent(
        () => import('./pages/customer-detail-page'),
        'CustomerDetailPage',
      ),
    }),
  ];
}
