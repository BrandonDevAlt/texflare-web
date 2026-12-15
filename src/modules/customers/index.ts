import { Contact } from 'lucide-react';
import type { AppModule } from '@/shared/router/app-module';
import { createCustomersRoutes } from './routes';

export const customersModule: AppModule = {
  name: 'customers',
  createProtectedRoutes: createCustomersRoutes,
  navItems: [
    {
      to: '/customers',
      label: 'Clientes',
      order: 400,
      group: 'sales',
      icon: Contact,
      roles: ['admin', 'sales', 'delivery'],
    },
  ],
};
