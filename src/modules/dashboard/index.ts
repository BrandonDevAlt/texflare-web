import { LayoutDashboard } from 'lucide-react';
import type { AppModule } from '@/shared/router/app-module';
import { createDashboardRoutes } from './routes';

export const dashboardModule: AppModule = {
  name: 'dashboard',
  createProtectedRoutes: createDashboardRoutes,
  navItems: [{ to: '/', label: 'Inicio', order: 0, icon: LayoutDashboard }],
};
