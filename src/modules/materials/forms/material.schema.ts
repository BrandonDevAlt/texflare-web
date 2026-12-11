import { z } from 'zod';
import {
  optionalMoneyText,
  optionalQuantityText,
  optionalText,
  quantityText,
  requiredText,
} from '@/shared/forms/fields';
import { materialUnits, movementReasons } from '@/shared/api/entities';

export const materialFormSchema = z.object({
  code: requiredText(40),
  name: requiredText(120),
  unit: z.enum(materialUnits),
  unitCost: optionalMoneyText,
  minStock: optionalQuantityText,
  supplierId: z.string(),
});
export type MaterialFormValues = z.infer<typeof materialFormSchema>;

export const movementFormSchema = z.object({
  materialId: z.string().min(1, 'Elige un material'),
  branchId: z.string().min(1, 'Elige una sede'),
  direction: z.enum(['in', 'out']),
  quantity: quantityText,
  reason: z.enum(movementReasons),
  reference: optionalText(80),
  note: optionalText(300),
});
export type MovementFormValues = z.infer<typeof movementFormSchema>;
