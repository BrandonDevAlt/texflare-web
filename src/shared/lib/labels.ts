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

export const paymentStatusLabels = {
  unpaid: 'Sin pago',
  partial: 'Pago parcial',
  paid: 'Pagado',
} as const;

export const paymentMethodLabels = {
  cash: 'Efectivo',
  card: 'Tarjeta',
  transfer: 'Transferencia',
  other: 'Otro',
} as const;

export const movementReasonLabels = {
  purchase: 'Compra',
  consumption: 'Consumo',
  production: 'Producción',
  sale: 'Venta',
  return: 'Devolución',
  adjustment: 'Ajuste',
} as const;

export const directionLabels = { in: 'Entrada', out: 'Salida' } as const;

export const materialUnitLabels = {
  unit: 'unidad',
  meter: 'metro',
  kilogram: 'kilogramo',
  gram: 'gramo',
  liter: 'litro',
} as const;

export const expenseCategoryLabels = {
  salaries: 'Sueldos',
  rent: 'Alquiler',
  services: 'Servicios',
  transport: 'Transporte',
  marketing: 'Marketing',
  other: 'Otros',
} as const;

export const stockLevelLabels = {
  ok: 'Normal',
  low: 'Bajo mínimo',
  out: 'Agotado',
} as const;

/** `#12` for a confirmed order, `Borrador` while it has no number yet. */
export function orderNumberLabel(number: number | null): string {
  return number === null ? 'Borrador' : `#${number}`;
}
