import { Shirt } from 'lucide-react';
import type { AppModule } from '@/shared/router/app-module';
import { createCatalogRoutes } from './routes';

export const catalogModule: AppModule = {
  name: 'catalog',
  createProtectedRoutes: createCatalogRoutes,
  navItems: [
    {
      to: '/products',
      label: 'Catálogo',
      order: 300,
      group: 'inventory',
      icon: Shirt,
      roles: ['admin', 'sales', 'production', 'delivery'],
    },
  ],
};
