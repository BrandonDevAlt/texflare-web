import { ShoppingBag } from 'lucide-react';
import type { AppModule } from '@/shared/router/app-module';
import { createOrdersRoutes } from './routes';

export const ordersModule: AppModule = {
  name: 'orders',
  createProtectedRoutes: createOrdersRoutes,
  navItems: [
    {
      to: '/orders',
      label: 'Ventas y pedidos',
      order: 410,
      group: 'sales',
      icon: ShoppingBag,
      roles: ['admin', 'sales', 'delivery'],
    },
  ],
};
