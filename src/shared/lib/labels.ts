/** Spanish labels for roles and states. Colors are decided with the final design. */

export const roleLabels = {
  owner: 'Propietario',
  admin: 'Administración',
  sales: 'Ventas',
  production: 'Producción',
  delivery: 'Distribución',
} as const;

export const orderStatusLabels = {
  draft: 'Borrador',
  confirmed: 'Confirmado',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
} as const;

export const productionStatusLabels = {
  planned: 'Planificada',
  in_progress: 'En curso',
  completed: 'Completada',
  cancelled: 'Cancelada',
} as const;

export const deliveryStatusLabels = {
  pending: 'Pendiente',
  assigned: 'Asignada',
  in_transit: 'En camino',
  delivered: 'Entregada',
  failed: 'Fallida',
  cancelled: 'Cancelada',
} as const;
