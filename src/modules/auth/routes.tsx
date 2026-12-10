import {
  createRoute,
  lazyRouteComponent,
  type AnyRoute,
} from '@tanstack/react-router';
import { z } from 'zod';

const searchSchema = z.object({ redirect: z.string().optional() });

export function createAuthRoutes(parent: AnyRoute): AnyRoute[] {
  return [
    createRoute({
      getParentRoute: () => parent,
      path: '/sign-in',
      validateSearch: (search) => searchSchema.parse(search),
      component: lazyRouteComponent(
        () => import('./pages/sign-in-page'),
        'SignInPage',
      ),
    }),
  ];
}
