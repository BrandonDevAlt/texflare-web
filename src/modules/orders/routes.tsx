import {
  createRoute,
  lazyRouteComponent,
  type AnyRoute,
} from '@tanstack/react-router';
import { newOrderSearchSchema, ordersSearchSchema } from './search';

export function createOrdersRoutes(parent: AnyRoute): AnyRoute[] {
  return [
    createRoute({
      getParentRoute: () => parent,
      path: '/orders',
      validateSearch: (search) => ordersSearchSchema.parse(search),
      component: lazyRouteComponent(
        () => import('./pages/orders-page'),
        'OrdersPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/orders/new',
      validateSearch: (search) => newOrderSearchSchema.parse(search),
      component: lazyRouteComponent(
        () => import('./pages/new-order-page'),
        'NewOrderPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/orders/$id',
      component: lazyRouteComponent(
        () => import('./pages/order-detail-page'),
        'OrderDetailPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/orders/$id/receipt',
      component: lazyRouteComponent(
        () => import('./pages/receipt-page'),
        'ReceiptPage',
      ),
    }),
  ];
}
