import {
  createRoute,
  lazyRouteComponent,
  type AnyRoute,
} from '@tanstack/react-router';
import { pageSearchSchema } from '@/shared/router/use-page-search';

export function createTenantsRoutes(parent: AnyRoute): AnyRoute[] {
  return [
    createRoute({
      getParentRoute: () => parent,
      path: '/branches',
      validateSearch: (search) => pageSearchSchema.parse(search),
      component: lazyRouteComponent(
        () => import('./pages/branches-page'),
        'BranchesPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/members',
      validateSearch: (search) => pageSearchSchema.parse(search),
      component: lazyRouteComponent(
        () => import('./pages/members-page'),
        'MembersPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/admin/tenants',
      component: lazyRouteComponent(
        () => import('./pages/admin-tenants-page'),
        'AdminTenantsPage',
      ),
    }),
  ];
}
