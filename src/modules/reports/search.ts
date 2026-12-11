import { z } from 'zod';
import { lastDays } from '@/shared/lib/date-range';

/** Date range and grouping live in the URL so a report can be shared. */
export function reportSearchSchema() {
  const defaults = lastDays(30);
  return z.object({
    from: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .catch(defaults.from)
      .default(defaults.from),
    to: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .catch(defaults.to)
      .default(defaults.to),
    groupBy: z.enum(['day', 'month']).catch('day').default('day'),
  });
}
export type ReportSearch = z.infer<ReturnType<typeof reportSearchSchema>>;
