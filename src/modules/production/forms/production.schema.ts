import { z } from 'zod';
import {
  countText,
  optionalText,
  positiveCountText,
  quantityText,
} from '@/shared/forms/fields';

export const productionFormSchema = z.object({
  branchId: z.string().min(1, 'Elige una sede'),
  notes: optionalText(500),
  items: z
    .array(
      z.object({
        variantId: z.string().min(1, 'Elige una variante'),
        quantity: positiveCountText,
      }),
    )
    .min(1, 'Agrega al menos un ítem'),
});
export type ProductionFormValues = z.infer<typeof productionFormSchema>;

export const completeFormSchema = z.object({
  items: z.array(
    z.object({ itemId: z.string(), produced: countText, defective: countText }),
  ),
});
export type CompleteFormValues = z.infer<typeof completeFormSchema>;

export const recipeFormSchema = z.object({
  lines: z.array(
    z.object({
      materialId: z.string().min(1, 'Elige un material'),
      quantityPerUnit: quantityText,
    }),
  ),
});
export type RecipeFormValues = z.infer<typeof recipeFormSchema>;
