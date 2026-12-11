import { useNavigate, useSearch } from '@tanstack/react-router';
import type { z } from 'zod';

/**
 * Filters and page of a list live in the URL. `setSearch` merges a patch and
 * goes back to page 1 when a filter (anything but `page`) changes.
 */
export function useListSearch<S extends z.ZodType<{ page: number }>>(
  schema: S,
) {
  const raw: unknown = useSearch({ strict: false });
  const navigate = useNavigate();
  const search = schema.parse(raw) as z.infer<S>;

  function setSearch(patch: Partial<z.infer<S>>) {
    const resetsPage = Object.keys(patch).some((key) => key !== 'page');
    void navigate({
      // The router is not registered (modules stay independent): untyped reducer.
      search: ((prev: Record<string, unknown>) => ({
        ...prev,
        ...(resetsPage ? { page: 1 } : {}),
        ...patch,
      })) as never,
      replace: true,
    });
  }

  return { search, setSearch };
}
