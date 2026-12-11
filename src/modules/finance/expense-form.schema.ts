import { z } from 'zod';
import { expenseCategories } from '@/shared/api/entities';
import { moneyText, requiredText } from '@/shared/forms/fields';

export const expenseFormSchema = z.object({
  category: z.enum(expenseCategories),
  description: requiredText(200),
  amount: moneyText,
  occurredAt: z.string(),
  branchId: z.string(),
});
export type ExpenseFormValues = z.infer<typeof expenseFormSchema>;
