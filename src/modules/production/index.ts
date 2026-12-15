import { Factory } from 'lucide-react';
import type { AppModule } from '@/shared/router/app-module';
import { createProductionRoutes } from './routes';

export const productionModule: AppModule = {
  name: 'production',
  createProtectedRoutes: createProductionRoutes,
  navItems: [
    {
      to: '/production-orders',
      label: 'Producción',
      order: 250,
      group: 'production',
      icon: Factory,
      roles: ['admin', 'production', 'sales'],
    },
  ],
};
