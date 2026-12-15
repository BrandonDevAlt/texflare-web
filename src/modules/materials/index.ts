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
      children: [
        { to: '/materials', label: 'Catálogo' },
        { to: '/materials/alerts', label: 'Alertas' },
        { to: '/material-movements', label: 'Movimientos' },
      ],
      icon: Layers,
      roles: ['admin', 'production'],
    },
  ],
};
