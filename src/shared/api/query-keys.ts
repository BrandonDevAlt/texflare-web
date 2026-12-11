/**
 * Cache keys shared between modules. A module never imports another module:
 * when an action changes data owned by another area (for example confirming an
 * order changes stock), it invalidates that area through these keys.
 */
export const queryKeys = {
  session: ['session'] as const,
  branches: ['branches'] as const,
  members: ['members'] as const,
  suppliers: ['suppliers'] as const,
  inventory: ['inventory'] as const,
  materials: ['materials'] as const,
  catalog: ['catalog'] as const,
  customers: ['customers'] as const,
  orders: ['orders'] as const,
  production: ['production'] as const,
  deliveries: ['deliveries'] as const,
  expenses: ['expenses'] as const,
  reports: ['reports'] as const,
} as const;
