import { Handshake } from 'lucide-react';
import type { AppModule } from '@/shared/router/app-module';
import { createSuppliersRoutes } from './routes';

export const suppliersModule: AppModule = {
  name: 'suppliers',
  createProtectedRoutes: createSuppliersRoutes,
  navItems: [
    {
      to: '/suppliers',
      label: 'Proveedores',
      order: 210,
      group: 'inventory',
      icon: Handshake,
      roles: ['admin', 'production'],
    },
  ],
};
