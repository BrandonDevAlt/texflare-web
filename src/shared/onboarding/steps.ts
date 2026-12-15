import type { TenantRole } from '../auth/session.schema';

/** How the app knows a step is done. */
export type StepDetector =
  | 'branches'
  | 'suppliers'
  | 'materials'
  | 'materialMovements'
  | 'products'
  | 'variants'
  | 'production'
  | 'customers'
  | 'orders'
  /** Cannot be derived from a list: the user marks it. */
  | 'manual';

export interface SetupStep {
  id: string;
  title: string;
  /** One line shown in the checklist. */
  summary: string;
  /** Why it matters, in the user's words. */
  why: string;
  /** Concrete things to do on the screen. */
  how: readonly string[];
  /** Screen that does the job: the record's `/new` page, or a list whose `?new=1` opens a modal. */
  to: string;
  opensCreate: boolean;
  actionLabel: string;
  detect: StepDetector;
  /** Skippable without blocking the rest of the flow. */
  optional: boolean;
  roles: readonly TenantRole[];
}

/** Order matters: each step builds on the previous ones. */
export const setupSteps: readonly SetupStep[] = [
  {
    id: 'branches',
    title: 'Revisa tus sedes',
    summary: 'El stock, la producción y las entregas se separan por sede.',
    why: 'Una sede es un punto físico de tu negocio (taller, tienda, bodega). Todo lo que registres después queda asociado a una sede.',
    how: [
      'Entra a Sedes y confirma que existe al menos una.',
      'Si tienes más de un local, crea una sede por cada uno.',
      'Usa un código corto sin espacios, por ejemplo "taller" o "centro".',
    ],
    to: '/branches',
    opensCreate: true,
    actionLabel: 'Crear una sede',
    detect: 'branches',
    optional: false,
    roles: ['admin'],
  },
  {
    id: 'suppliers',
    title: 'Registra tus proveedores',
    summary: 'A quién le compras telas, hilos y demás insumos.',
    why: 'Con proveedores guardados sabes dónde reponer cada insumo. Puedes saltar este paso y volver cuando quieras.',
    how: [
      'Pulsa "Nuevo proveedor".',
      'Escribe el nombre y, si quieres, contacto, correo y teléfono.',
    ],
    to: '/suppliers/new',
    opensCreate: false,
    actionLabel: 'Crear un proveedor',
    detect: 'suppliers',
    optional: true,
    roles: ['admin', 'production'],
  },
  {
    id: 'materials',
    title: 'Crea tu materia prima',
    summary: 'Telas, hilos, cierres, etiquetas: lo que consumes al producir.',
    why: 'La materia prima es la base de las recetas: cada prenda que produzcas descontará sus insumos de aquí.',
    how: [
      'Pulsa "Nuevo material".',
      'Ponle nombre, una unidad de medida (metros, unidades, kg) y un stock mínimo.',
      'El stock mínimo dispara una alerta cuando te estés quedando sin material.',
      'Repite para cada insumo importante (empieza con 2 o 3).',
    ],
    to: '/materials/new',
    opensCreate: false,
    actionLabel: 'Crear materia prima',
    detect: 'materials',
    optional: false,
    roles: ['admin', 'production'],
  },
  {
    id: 'material-stock',
    title: 'Registra la existencia inicial',
    summary: 'Cuánto material tienes hoy en cada sede.',
    why: 'Crear un material no le pone cantidad. El stock se mueve solo con movimientos, así queda historial de todo.',
    how: [
      'Pulsa "Registrar movimiento".',
      'Elige el material, la sede y el tipo "Entrada".',
      'Escribe la cantidad que hay ahora mismo.',
      'Si te equivocas no se edita: se corrige con una reversa.',
    ],
    to: '/material-movements',
    opensCreate: true,
    actionLabel: 'Registrar una entrada',
    detect: 'materialMovements',
    optional: false,
    roles: ['admin', 'production'],
  },
  {
    id: 'products',
    title: 'Crea un modelo del catálogo',
    summary: 'Una prenda que vendes: camiseta, short, conjunto…',
    why: 'El modelo agrupa las variantes (talla y color) de una misma prenda.',
    how: [
      'Pulsa "Nuevo modelo" y escribe el nombre.',
      'Al guardar te lleva al detalle del modelo, donde se agregan las variantes.',
    ],
    to: '/products/new',
    opensCreate: false,
    actionLabel: 'Crear un modelo',
    detect: 'products',
    optional: false,
    roles: ['admin', 'production'],
  },
  {
    id: 'variants',
    title: 'Agrega variantes (talla y color)',
    summary: 'Cada combinación que vendes tiene su SKU, precio y stock.',
    why: 'Se vende, se produce y se cuenta stock por variante, no por modelo.',
    how: [
      'Abre el modelo y pulsa "Nueva variante".',
      'Define SKU único, talla, color y precio de venta.',
      'Crea al menos una variante para poder vender.',
    ],
    to: '/products',
    opensCreate: false,
    actionLabel: 'Ir al catálogo',
    detect: 'variants',
    optional: false,
    roles: ['admin', 'production'],
  },
  {
    id: 'recipes',
    title: 'Define la receta de una variante',
    summary: 'Qué materia prima y cuánta consume cada prenda.',
    why: 'La receta es lo que permite que producir descuente materia prima y sume stock de producto terminado.',
    how: [
      'Entra a Recetas y elige una variante.',
      'Agrega cada material con la cantidad que usa una prenda.',
      'Guarda la receta.',
    ],
    to: '/recipes',
    opensCreate: false,
    actionLabel: 'Ir a Recetas',
    detect: 'manual',
    optional: false,
    roles: ['admin', 'production'],
  },
  {
    id: 'production',
    title: 'Lanza una orden de producción',
    summary: 'Convierte materia prima en prendas listas para vender.',
    why: 'Al iniciar la orden se consume la materia prima; al completarla se suma el stock de producto terminado.',
    how: [
      'Pulsa "Nueva orden" y elige variante, sede y cantidad.',
      'Abre la orden, pulsa "Iniciar" y, al terminar, "Completar".',
    ],
    to: '/production-orders/new',
    opensCreate: false,
    actionLabel: 'Crear una orden',
    detect: 'production',
    optional: false,
    roles: ['admin', 'production'],
  },
  {
    id: 'customers',
    title: 'Registra a tu primer cliente',
    summary: 'Quién te compra y cómo contactarlo.',
    why: 'Los pedidos, pagos y entregas se asocian a un cliente.',
    how: ['Pulsa "Nuevo cliente" y completa nombre y datos de contacto.'],
    to: '/customers/new',
    opensCreate: false,
    actionLabel: 'Crear un cliente',
    detect: 'customers',
    optional: false,
    roles: ['admin', 'sales'],
  },
  {
    id: 'orders',
    title: 'Crea tu primer pedido',
    summary: 'Del borrador a la entrega y el cobro.',
    why: 'El pedido nace como borrador; al confirmarlo se descuenta el stock. Después registras pagos y la entrega.',
    how: [
      'Pulsa "Nuevo pedido", elige cliente y sede, y agrega los ítems.',
      'Confirma el pedido desde su detalle.',
      'Registra el pago y crea la entrega cuando salga.',
    ],
    to: '/orders/new',
    opensCreate: false,
    actionLabel: 'Crear un pedido',
    detect: 'orders',
    optional: false,
    roles: ['admin', 'sales'],
  },
];
