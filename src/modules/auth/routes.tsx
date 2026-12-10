import {
  createRoute,
  lazyRouteComponent,
  type AnyRoute,
} from '@tanstack/react-router';
import { z } from 'zod';

const redirectSearchSchema = z.object({ redirect: z.string().optional() });
const tokenSearchSchema = z.object({ token: z.string().optional() });

export function createAuthRoutes(parent: AnyRoute): AnyRoute[] {
  return [
    createRoute({
      getParentRoute: () => parent,
      path: '/sign-in',
      validateSearch: (search) => redirectSearchSchema.parse(search),
      component: lazyRouteComponent(
        () => import('./pages/sign-in-page'),
        'SignInPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/sign-up',
      component: lazyRouteComponent(
        () => import('./pages/sign-up-page'),
        'SignUpPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/verify-email',
      validateSearch: (search) => tokenSearchSchema.parse(search),
      component: lazyRouteComponent(
        () => import('./pages/verify-email-page'),
        'VerifyEmailPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/forgot-password',
      component: lazyRouteComponent(
        () => import('./pages/forgot-password-page'),
        'ForgotPasswordPage',
      ),
    }),
    createRoute({
      getParentRoute: () => parent,
      path: '/reset-password',
      validateSearch: (search) => tokenSearchSchema.parse(search),
      component: lazyRouteComponent(
        () => import('./pages/reset-password-page'),
        'ResetPasswordPage',
      ),
    }),
  ];
}
