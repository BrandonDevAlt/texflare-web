import { z } from 'zod';
import { orderStatuses, paymentStatuses } from '@/shared/api/entities';

export const ordersSearchSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1).default(1),
  status: z.enum(orderStatuses).optional().catch(undefined),
  paymentStatus: z.enum(paymentStatuses).optional().catch(undefined),
});

export const newOrderSearchSchema = z.object({
  customerId: z.string().optional().catch(undefined),
});
