import { Truck } from 'lucide-react';
import type { AppModule } from '@/shared/router/app-module';
import { createDeliveriesRoutes } from './routes';

export const deliveriesModule: AppModule = {
  name: 'deliveries',
  createProtectedRoutes: createDeliveriesRoutes,
  navItems: [
    {
      to: '/deliveries',
      label: 'Distribución',
      order: 420,
      group: 'sales',
      icon: Truck,
      roles: ['admin', 'sales', 'delivery'],
    },
  ],
};
