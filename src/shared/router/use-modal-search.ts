import { useNavigate, useSearch } from '@tanstack/react-router';
import { z } from 'zod';

/**
 * Search params that drive a create/edit modal. Spread `modalSearchShape` into
 * a module's `validateSearch` schema so the router keeps them in the URL.
 */
export const modalSearchShape = {
  new: z.enum(['1']).optional().catch(undefined),
  edit: z.string().optional().catch(undefined),
};

const modalSearchSchema = z.object(modalSearchShape);

/**
 * The open/closed state of a create or edit modal lives in the URL: it can be
 * deep-linked, "back" closes it and the command palette can open it.
 */
export function useModalSearch() {
  const raw: unknown = useSearch({ strict: false });
  const navigate = useNavigate();
  const { new: isNew, edit } = modalSearchSchema.parse(raw);

  function patch(next: Record<string, unknown>) {
    void navigate({
      // The router is not registered (modules stay independent): untyped reducer.
      search: ((prev: Record<string, unknown>) => ({
        ...prev,
        ...next,
      })) as never,
    });
  }

  return {
    isCreating: isNew === '1',
    editId: edit,
    openNew: (extra?: Record<string, unknown>) =>
      patch({ ...extra, new: '1', edit: undefined }),
    openEdit: (id: string) => patch({ edit: id, new: undefined }),
    close: () => patch({ new: undefined, edit: undefined }),
  };
}
