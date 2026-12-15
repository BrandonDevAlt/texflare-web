import {
  createRoute,
  lazyRouteComponent,
  type AnyRoute,
} from '@tanstack/react-router';

export function createOnboardingRoutes(parent: AnyRoute): AnyRoute[] {
  return [
    createRoute({
      getParentRoute: () => parent,
      path: '/getting-started',
      component: lazyRouteComponent(
        () => import('./pages/getting-started-page'),
        'GettingStartedPage',
      ),
    }),
  ];
}
