import { z } from 'zod';
import { expenseCategories } from '@/shared/api/entities';

export const expensesSearchSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1).default(1),
  category: z.enum(expenseCategories).optional().catch(undefined),
  from: z.string().optional().catch(undefined),
  to: z.string().optional().catch(undefined),
  includeVoided: z.boolean().optional().catch(undefined),
});
