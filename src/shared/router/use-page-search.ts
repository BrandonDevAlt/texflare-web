import { useNavigate, useSearch } from '@tanstack/react-router';
import { z } from 'zod';

/** The page of a list lives in the URL (`?page=2`), so it survives reloads and links. */
export const pageSearchSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1).default(1),
});

export function usePageSearch() {
  const search: unknown = useSearch({ strict: false });
  const navigate = useNavigate();
  const { page } = pageSearchSchema.parse(search);
  return {
    page,
    // The router is not registered (modules stay independent), so its search
    // typing is `never`; the reducer keeps the other filters of the URL.
    setPage: (next: number) =>
      void navigate({
        search: ((prev: Record<string, unknown>) => ({
          ...prev,
          page: next,
        })) as never,
      }),
  };
}
