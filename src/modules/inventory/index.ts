import { Package } from 'lucide-react';
import type { AppModule } from '@/shared/router/app-module';
import { createInventoryRoutes } from './routes';

export const inventoryModule: AppModule = {
  name: 'inventory',
  createProtectedRoutes: createInventoryRoutes,
  navItems: [
    {
      to: '/inventory',
      label: 'Inventario',
      order: 310,
      icon: Package,
      roles: ['admin', 'sales', 'production', 'delivery'],
    },
  ],
};
