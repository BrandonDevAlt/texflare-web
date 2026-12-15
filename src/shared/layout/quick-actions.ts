import type { TenantRole } from '../auth/session.schema';

export interface QuickAction {
  label: string;
  /** The record's `/new` page. */
  to: string;
  roles: readonly TenantRole[];
}

/** "Create" shortcuts of the command palette; they open the record's new page. */
export const quickActions: readonly QuickAction[] = [
  { label: 'Nuevo pedido', to: '/orders/new', roles: ['admin', 'sales'] },
  { label: 'Nuevo cliente', to: '/customers/new', roles: ['admin', 'sales'] },
  { label: 'Nueva entrega', to: '/deliveries/new', roles: ['admin', 'sales'] },
  {
    label: 'Nueva orden de producción',
    to: '/production-orders/new',
    roles: ['admin', 'production'],
  },
  {
    label: 'Nuevo material',
    to: '/materials/new',
    roles: ['admin', 'production'],
  },
  {
    label: 'Nuevo proveedor',
    to: '/suppliers/new',
    roles: ['admin', 'production'],
  },
  {
    label: 'Nuevo modelo',
    to: '/products/new',
    roles: ['admin', 'production'],
  },
];
