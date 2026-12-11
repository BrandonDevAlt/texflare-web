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
      icon: ChartColumn,
      roles: ['admin'],
    },
  ],
};
