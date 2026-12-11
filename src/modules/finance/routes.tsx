import {
  createRoute,
  lazyRouteComponent,
  type AnyRoute,
} from '@tanstack/react-router';
import { expensesSearchSchema } from './search';

export function createFinanceRoutes(parent: AnyRoute): AnyRoute[] {
  return [
    createRoute({
      getParentRoute: () => parent,
      path: '/expenses',
      validateSearch: (search) => expensesSearchSchema.parse(search),
      component: lazyRouteComponent(
        () => import('./pages/expenses-page'),
        'ExpensesPage',
      ),
    }),
  ];
}
