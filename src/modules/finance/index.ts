import { Wallet } from 'lucide-react';
import type { AppModule } from '@/shared/router/app-module';
import { createFinanceRoutes } from './routes';

export const financeModule: AppModule = {
  name: 'finance',
  createProtectedRoutes: createFinanceRoutes,
  navItems: [
    {
      to: '/expenses',
      label: 'Gastos',
      order: 600,
      group: 'finance',
      icon: Wallet,
      roles: ['admin'],
    },
  ],
};
