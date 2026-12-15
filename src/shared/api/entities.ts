import { z } from 'zod';
import { pageSchema } from './response-schemas';

/**
 * Response shapes of the business endpoints. The OpenAPI does not declare
 * response bodies yet, so each one is validated here, at the edge.
 * Money is integer cents (USD); dates are ISO 8601 strings.
 */

const id = z.string();
const iso = z.string();
const text = z.string().nullable();

export const supplierSchema = z.object({
  id,
  name: z.string(),
  contactName: text,
  email: text,
  phone: text,
  notes: text,
  createdAt: iso,
});
export type Supplier = z.infer<typeof supplierSchema>;
export const supplierPageSchema = pageSchema(supplierSchema);

export const materialUnits = [
  'unit',
  'meter',
  'kilogram',
  'gram',
  'liter',
] as const;
export type MaterialUnit = (typeof materialUnits)[number];

export const materialSchema = z.object({
  id,
  code: z.string(),
  name: z.string(),
  unit: z.enum(materialUnits),
  unitCostCents: z.number(),
  minStock: z.number(),
  supplierId: z.string().nullable(),
  totalStock: z.number(),
});
export type Material = z.infer<typeof materialSchema>;
export const materialPageSchema = pageSchema(materialSchema);

export const materialDetailSchema = materialSchema.extend({
  stock: z.array(
    z.object({ branchId: id, branchName: z.string(), quantity: z.number() }),
  ),
});
export type MaterialDetail = z.infer<typeof materialDetailSchema>;

export const stockLevels = ['ok', 'low', 'out'] as const;

export const materialAlertSchema = z.object({
  materialId: id,
  code: z.string(),
  name: z.string(),
  unit: z.enum(materialUnits),
  branchId: id,
  branchName: z.string(),
  quantity: z.number(),
  minStock: z.number(),
  level: z.enum(stockLevels),
});
export type MaterialAlert = z.infer<typeof materialAlertSchema>;
export const materialAlertPageSchema = pageSchema(materialAlertSchema);

export const movementReasons = [
  'purchase',
  'consumption',
  'production',
  'sale',
  'return',
  'adjustment',
] as const;
export type MovementReason = (typeof movementReasons)[number];

export const movementSchema = z.object({
  id,
  branchId: id,
  direction: z.enum(['in', 'out']),
  quantity: z.number(),
  reason: z.enum(movementReasons),
  reference: text,
  note: text,
  reversesMovementId: z.string().nullable(),
  createdBy: z.string().nullable(),
  occurredAt: iso,
});
export const materialMovementSchema = movementSchema.extend({ materialId: id });
export type MaterialMovement = z.infer<typeof materialMovementSchema>;
export const materialMovementPageSchema = pageSchema(materialMovementSchema);
export const inventoryMovementSchema = movementSchema.extend({ variantId: id });
export type InventoryMovement = z.infer<typeof inventoryMovementSchema>;
export const inventoryMovementPageSchema = pageSchema(inventoryMovementSchema);

export const productSchema = z.object({
  id,
  name: z.string(),
  description: text,
  category: text,
  variantCount: z.number(),
});
export type Product = z.infer<typeof productSchema>;
export const productPageSchema = pageSchema(productSchema);

export const variantBaseSchema = z.object({
  id,
  productId: id,
  sku: z.string(),
  size: z.string(),
  color: z.string(),
  priceCents: z.number(),
  costCents: z.number().nullable(),
  minStock: z.number(),
});
export const variantSchema = variantBaseSchema.extend({
  productName: z.string(),
});
export type Variant = z.infer<typeof variantSchema>;
export const variantPageSchema = pageSchema(variantSchema);

export const productDetailSchema = z.object({
  id,
  name: z.string(),
  description: text,
  category: text,
  variants: z.array(variantBaseSchema),
});
export type ProductDetail = z.infer<typeof productDetailSchema>;

export const stockRowSchema = z.object({
  variantId: id,
  sku: z.string(),
  productId: id,
  productName: z.string(),
  size: z.string(),
  color: z.string(),
  branchId: id,
  branchName: z.string(),
  quantity: z.number(),
  minStock: z.number(),
  level: z.enum(stockLevels),
});
export type StockRow = z.infer<typeof stockRowSchema>;
export const stockPageSchema = pageSchema(stockRowSchema);

export const customerSchema = z.object({
  id,
  name: z.string(),
  email: text,
  phone: text,
  document: text,
  address: text,
  notes: text,
  createdAt: iso,
});
export type Customer = z.infer<typeof customerSchema>;
export const customerPageSchema = pageSchema(customerSchema);

export const orderStatuses = [
  'draft',
  'confirmed',
  'delivered',
  'cancelled',
] as const;
export type OrderStatus = (typeof orderStatuses)[number];
export const paymentStatuses = ['unpaid', 'partial', 'paid'] as const;
export type PaymentStatus = (typeof paymentStatuses)[number];
export const paymentMethods = ['cash', 'card', 'transfer', 'other'] as const;
export type PaymentMethod = (typeof paymentMethods)[number];

export const orderSummarySchema = z.object({
  id,
  /** `null` while the order is a draft: the number is assigned on confirmation. */
  number: z.number().nullable(),
  status: z.enum(orderStatuses),
  branchId: id,
  branchName: z.string(),
  customerId: z.string().nullable(),
  customerName: z.string().nullable(),
  subtotalCents: z.number(),
  discountCents: z.number(),
  totalCents: z.number(),
  paidCents: z.number(),
  notes: text,
  confirmedAt: text,
  deliveredAt: text,
  deliveryAuthorizedBy: text,
  cancelledAt: text,
  createdAt: iso,
  balanceCents: z.number(),
  paymentStatus: z.enum(paymentStatuses),
});
export type OrderSummary = z.infer<typeof orderSummarySchema>;
export const orderPageSchema = pageSchema(orderSummarySchema);

export const paymentSchema = z.object({
  id,
  amountCents: z.number(),
  method: z.enum(paymentMethods),
  reference: text,
  paidAt: iso,
});

export const orderDetailSchema = orderSummarySchema.extend({
  items: z.array(
    z.object({
      id,
      variantId: id,
      description: z.string(),
      quantity: z.number(),
      unitPriceCents: z.number(),
      exchangedQuantity: z.number(),
      lineTotalCents: z.number(),
    }),
  ),
  payments: z.array(paymentSchema),
  exchanges: z.array(z.unknown()),
});
export type OrderDetail = z.infer<typeof orderDetailSchema>;

export const receiptSchema = z.object({
  receiptNumber: z.string(),
  number: z.number(),
  issuedAt: iso,
  business: z.string(),
  branch: z.string(),
  customer: text,
  currency: z.string(),
  items: z.array(
    z.object({
      description: z.string(),
      quantity: z.number(),
      unitPriceCents: z.number(),
      lineTotalCents: z.number(),
    }),
  ),
  subtotalCents: z.number(),
  discountCents: z.number(),
  totalCents: z.number(),
  payments: z.array(paymentSchema),
  paidCents: z.number(),
  balanceCents: z.number(),
  paymentStatus: z.enum(paymentStatuses),
  legend: z.string(),
});
export type Receipt = z.infer<typeof receiptSchema>;

export const productionStatuses = [
  'planned',
  'in_progress',
  'completed',
  'cancelled',
] as const;
export type ProductionStatus = (typeof productionStatuses)[number];

export const productionSummarySchema = z.object({
  id,
  branchId: id,
  branchName: z.string(),
  status: z.enum(productionStatuses),
  notes: text,
  startedAt: text,
  completedAt: text,
  cancelledAt: text,
  createdAt: iso,
});
export type ProductionSummary = z.infer<typeof productionSummarySchema>;
export const productionPageSchema = pageSchema(productionSummarySchema);

export const productionDetailSchema = productionSummarySchema.extend({
  items: z.array(
    z.object({
      id,
      variantId: id,
      description: z.string(),
      quantityPlanned: z.number(),
      quantityProduced: z.number().nullable(),
      quantityDefective: z.number().nullable(),
    }),
  ),
  consumptions: z.array(
    z.object({
      materialId: id,
      materialName: z.string(),
      unit: z.enum(materialUnits),
      quantity: z.number(),
      unitCostCents: z.number(),
      costCents: z.number(),
    }),
  ),
  materialCostCents: z.number(),
});
export type ProductionDetail = z.infer<typeof productionDetailSchema>;

export const recipeSchema = z.object({
  lines: z.array(
    z.object({
      materialId: id,
      materialName: z.string(),
      unit: z.enum(materialUnits),
      quantityPerUnit: z.number(),
    }),
  ),
});
export type Recipe = z.infer<typeof recipeSchema>;

export const recipeListItemSchema = z.object({
  variantId: id,
  productName: z.string(),
  sku: z.string(),
  size: z.string(),
  color: z.string(),
  lines: recipeSchema.shape.lines,
});
export type RecipeListItem = z.infer<typeof recipeListItemSchema>;
export const recipePageSchema = pageSchema(recipeListItemSchema);

export const deliveryStatuses = [
  'pending',
  'assigned',
  'in_transit',
  'delivered',
  'failed',
  'cancelled',
] as const;
export type DeliveryStatus = (typeof deliveryStatuses)[number];

export const deliverySchema = z.object({
  id,
  status: z.enum(deliveryStatuses),
  orderId: id,
  orderNumber: z.number(),
  customerName: z.string().nullable(),
  branchId: id,
  branchName: z.string(),
  courierId: z.string().nullable(),
  courierEmail: z.string().nullable(),
  route: text,
  address: text,
  scheduledFor: text,
  authorizedBy: text,
  dispatchedAt: text,
  receivedAt: text,
  receivedBy: text,
  receptionNote: text,
  failureReason: text,
  createdAt: iso,
});
export type Delivery = z.infer<typeof deliverySchema>;
export const deliveryPageSchema = pageSchema(deliverySchema);

export const courierSchema = z.object({ userId: id, email: z.string() });
export const courierListSchema = z.object({ data: z.array(courierSchema) });

export const expenseCategories = [
  'salaries',
  'rent',
  'services',
  'transport',
  'marketing',
  'other',
] as const;
export type ExpenseCategory = (typeof expenseCategories)[number];

export const expenseSchema = z.object({
  id,
  branchId: z.string().nullable(),
  category: z.enum(expenseCategories),
  description: z.string(),
  amountCents: z.number(),
  occurredAt: iso,
  voidedAt: text,
  createdAt: iso,
});
export type Expense = z.infer<typeof expenseSchema>;
export const expensePageSchema = pageSchema(expenseSchema);

export const salesReportSchema = z.object({
  from: iso,
  to: iso,
  orders: z.number(),
  subtotalCents: z.number(),
  discountCents: z.number(),
  totalCents: z.number(),
  collectedCents: z.number(),
  series: z.array(
    z.object({
      period: z.string(),
      orders: z.number(),
      totalCents: z.number(),
    }),
  ),
  topProducts: z.array(
    z.object({
      description: z.string(),
      units: z.number(),
      totalCents: z.number(),
    }),
  ),
});
export type SalesReport = z.infer<typeof salesReportSchema>;

export const profitReportSchema = z.object({
  from: iso,
  to: iso,
  incomeCents: z.number(),
  expensesCents: z.number(),
  materialCostCents: z.number(),
  costsCents: z.number(),
  profitCents: z.number(),
  expensesByCategory: z.array(
    z.object({ category: z.string(), amountCents: z.number() }),
  ),
});
export type ProfitReport = z.infer<typeof profitReportSchema>;

export const inventoryReportSchema = z.object({
  variants: z.object({
    variants: z.number(),
    units: z.number(),
    belowMin: z.number(),
    outOfStock: z.number(),
  }),
  materials: z.object({
    materials: z.number(),
    belowMin: z.number(),
    outOfStock: z.number(),
  }),
});
export type InventoryReport = z.infer<typeof inventoryReportSchema>;

export const operationsReportSchema = z.object({
  orders: z.object({
    draft: z.number(),
    confirmed: z.number(),
    delivered: z.number(),
    cancelled: z.number(),
  }),
  pendingPayments: z.object({
    confirmedOrders: z.number(),
    unpaid: z.number(),
    partial: z.number(),
    balanceCents: z.number(),
    confirmedWithoutDelivery: z.number(),
  }),
  deliveries: z.object({
    pending: z.number(),
    assigned: z.number(),
    in_transit: z.number(),
    delivered: z.number(),
    failed: z.number(),
    cancelled: z.number(),
  }),
  production: z.object({
    planned: z.number(),
    in_progress: z.number(),
    completed: z.number(),
    cancelled: z.number(),
  }),
});
export type OperationsReport = z.infer<typeof operationsReportSchema>;
