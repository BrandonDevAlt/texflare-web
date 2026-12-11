import { z } from 'zod';
import { deliveryStatuses } from '@/shared/api/entities';

export const deliveriesSearchSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1).default(1),
  status: z.enum(deliveryStatuses).optional().catch(undefined),
});

export const newDeliverySearchSchema = z.object({
  orderId: z.string().optional().catch(undefined),
});
