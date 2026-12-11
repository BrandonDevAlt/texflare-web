import {
  createRoute,
  lazyRouteComponent,
  type AnyRoute,
} from '@tanstack/react-router';
import { deliveriesSearchSchema, newDeliverySearchSchema } from './search';

export function createDeliveriesRoutes(parent: AnyRoute): AnyRoute[] {
  return [
    createRoute({
      getParentRoute: () => parent,
      path: '/deliveries',
      validateSearch: (search) => deliveriesSearchSchema.parse(search),
      component: lazyRouteComponent(
        () => import('./pages/deliveries-page'),
        'DeliveriesPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/deliveries/new',
      validateSearch: (search) => newDeliverySearchSchema.parse(search),
      component: lazyRouteComponent(
        () => import('./pages/new-delivery-page'),
        'NewDeliveryPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/deliveries/$id',
      component: lazyRouteComponent(
        () => import('./pages/delivery-detail-page'),
        'DeliveryDetailPage',
      ),
    }),
  ];
}
