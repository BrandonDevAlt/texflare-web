import { z } from 'zod';
import { optionalText, requiredText } from '@/shared/forms/fields';

export const deliveryFormSchema = z.object({
  orderId: z.string().min(1, 'Elige un pedido'),
  courierId: z.string(),
  route: optionalText(120),
  address: optionalText(300),
  scheduledFor: z.string(),
});
export type DeliveryFormValues = z.infer<typeof deliveryFormSchema>;

export const receptionFormSchema = z.object({
  receivedBy: requiredText(120),
  note: optionalText(300),
});
export type ReceptionFormValues = z.infer<typeof receptionFormSchema>;

export const failFormSchema = z.object({ reason: requiredText(300) });
export type FailFormValues = z.infer<typeof failFormSchema>;

/** `datetime-local` value (browser zone) to an ISO 8601 string; empty is `undefined`. */
export function toIso(local: string): string | undefined {
  if (local.trim() === '') {
    return undefined;
  }
  const date = new Date(local);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

/** ISO 8601 back to a `datetime-local` value in the browser zone. */
export function toLocalInput(iso: string | null): string {
  if (!iso) {
    return '';
  }
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
