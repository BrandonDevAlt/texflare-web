import { z } from 'zod';
import {
  optionalMoneyText,
  optionalText,
  positiveCountText,
} from '@/shared/forms/fields';

export const orderFormSchema = z.object({
  branchId: z.string().min(1, 'Elige una sede'),
  customerId: z.string(),
  discount: optionalMoneyText,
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
export type OrderFormValues = z.infer<typeof orderFormSchema>;

export const paymentFormSchema = z.object({
  amount: z.string().min(1, 'Ingresa el importe'),
  method: z.enum(['cash', 'card', 'transfer', 'other']),
  reference: optionalText(80),
});
export type PaymentFormValues = z.infer<typeof paymentFormSchema>;

export const exchangeFormSchema = z.object({
  orderItemId: z.string().min(1, 'Elige el ítem a cambiar'),
  newVariantId: z.string().min(1, 'Elige la variante nueva'),
  quantity: positiveCountText,
  note: optionalText(300),
});
export type ExchangeFormValues = z.infer<typeof exchangeFormSchema>;
