import { z } from 'zod';
import {
  countText,
  moneyText,
  optionalMoneyText,
  optionalText,
  requiredText,
} from '@/shared/forms/fields';

export const productFormSchema = z.object({
  name: requiredText(120),
  category: optionalText(80),
  description: optionalText(500),
});
export type ProductFormValues = z.infer<typeof productFormSchema>;

export const variantFormSchema = z.object({
  sku: requiredText(60),
  size: requiredText(20),
  color: requiredText(40),
  price: moneyText,
  cost: optionalMoneyText,
  minStock: countText,
});
export type VariantFormValues = z.infer<typeof variantFormSchema>;
