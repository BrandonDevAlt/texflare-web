import { Building2, Store, Users } from 'lucide-react';
import type { AppModule } from '@/shared/router/app-module';
import { createTenantsRoutes } from './routes';

export const tenantsModule: AppModule = {
  name: 'tenants',
  createProtectedRoutes: createTenantsRoutes,
  navItems: [
    {
      to: '/branches',
      label: 'Sedes',
      order: 900,
      group: 'settings',
      icon: Building2,
      roles: ['admin'],
    },
    {
      to: '/members',
      label: 'Equipo',
      order: 910,
      group: 'settings',
      icon: Users,
      roles: ['admin'],
    },
    {
      to: '/admin/tenants',
      label: 'Negocios',
      order: 990,
      group: 'settings',
      icon: Store,
      superadminOnly: true,
    },
  ],
};
