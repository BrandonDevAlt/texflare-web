import { Layers } from 'lucide-react';
import type { AppModule } from '@/shared/router/app-module';
import { createMaterialsRoutes } from './routes';

export const materialsModule: AppModule = {
  name: 'materials',
  createProtectedRoutes: createMaterialsRoutes,
  navItems: [
    {
      to: '/materials',
      label: 'Materia prima',
      order: 200,
      group: 'inventory',
      icon: Layers,
      roles: ['admin', 'production'],
    },
  ],
};
