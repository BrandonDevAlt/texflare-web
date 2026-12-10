import type { AppModule } from '@/shared/router/app-module';
import { createTenantsRoutes } from './routes';

export const tenantsModule: AppModule = {
  name: 'tenants',
  createProtectedRoutes: createTenantsRoutes,
  navItems: [
    { to: '/branches', label: 'Sedes', order: 900, roles: ['admin'] },
    { to: '/members', label: 'Equipo', order: 910, roles: ['admin'] },
    {
      to: '/admin/tenants',
      label: 'Negocios',
      order: 990,
      superadminOnly: true,
    },
  ],
};
