import { z } from 'zod';
import { movementReasons } from '@/shared/api/entities';
import { optionalText, positiveCountText } from '@/shared/forms/fields';

export const inventoryMovementFormSchema = z.object({
  variantId: z.string().min(1, 'Elige una variante'),
  branchId: z.string().min(1, 'Elige una sede'),
  direction: z.enum(['in', 'out']),
  quantity: positiveCountText,
  reason: z.enum(movementReasons),
  reference: optionalText(80),
  note: optionalText(300),
});
export type InventoryMovementFormValues = z.infer<
  typeof inventoryMovementFormSchema
>;
