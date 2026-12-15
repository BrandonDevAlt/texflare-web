import { ChartColumn } from 'lucide-react';
import type { AppModule } from '@/shared/router/app-module';
import { createReportsRoutes } from './routes';

export const reportsModule: AppModule = {
  name: 'reports',
  createProtectedRoutes: createReportsRoutes,
  navItems: [
    {
      to: '/reports/sales',
      label: 'Reportes',
      order: 650,
      group: 'finance',
      children: [
        { to: '/reports/sales', label: 'Ventas' },
        { to: '/reports/profit', label: 'Ganancia' },
        { to: '/reports/inventory', label: 'Inventario' },
        { to: '/reports/operations', label: 'Operaciones' },
      ],
      icon: ChartColumn,
      roles: ['admin'],
    },
  ],
};
