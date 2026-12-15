import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { z } from 'zod';
import { canAccess } from '../auth/can';
import { useSession } from '../auth/session-context';
import {
  branchesControllerList,
  customersControllerList,
  userMetadataControllerGet,
  userMetadataControllerSet,
  materialMovementsControllerList,
  materialsControllerList,
  ordersControllerList,
  productionControllerList,
  productsControllerList,
  suppliersControllerList,
  variantsControllerList,
} from '../api/generated/endpoints';
import { queryKeys } from '../api/query-keys';
import { parseResponse } from '../api/response-schemas';
import { setupSteps, type SetupStep, type StepDetector } from './steps';

const totalSchema = z.object({ meta: z.object({ total: z.number() }) });
const ONE = { page: 1, pageSize: 1 } as const;

const counters: Record<
  Exclude<StepDetector, 'manual'>,
  { key: readonly string[]; fetch: () => Promise<{ data: unknown }> }
> = {
  branches: {
    key: queryKeys.branches,
    fetch: () => branchesControllerList(ONE),
  },
  suppliers: {
    key: queryKeys.suppliers,
    fetch: () => suppliersControllerList(ONE),
  },
  materials: {
    key: queryKeys.materials,
    fetch: () => materialsControllerList(ONE),
  },
  materialMovements: {
    key: queryKeys.materials,
    fetch: () => materialMovementsControllerList(ONE),
  },
  products: {
    key: queryKeys.catalog,
    fetch: () => productsControllerList(ONE),
  },
  variants: {
    key: queryKeys.catalog,
    fetch: () => variantsControllerList(ONE),
  },
  production: {
    key: queryKeys.production,
    fetch: () => productionControllerList(ONE),
  },
  customers: {
    key: queryKeys.customers,
    fetch: () => customersControllerList(ONE),
  },
  orders: { key: queryKeys.orders, fetch: () => ordersControllerList(ONE) },
};

interface Stored {
  dismissed: boolean;
  manualDone: string[];
}

const EMPTY: Stored = { dismissed: false, manualDone: [] };

const storedSchema = z.object({
  dismissed: z.boolean(),
  manualDone: z.array(z.string()),
});
/** `users.metadata.onboarding`: progress keyed by business id. */
const onboardingSchema = z.record(z.string(), storedSchema);
const metadataSchema = z.object({ onboarding: onboardingSchema.optional() });

const metadataKey = ['user-metadata'] as const;

export type StepStatus = 'done' | 'pending';

export interface SetupProgress {
  steps: readonly (SetupStep & { status: StepStatus })[];
  isLoading: boolean;
  doneCount: number;
  total: number;
  /** All required steps finished. */
  complete: boolean;
  dismissed: boolean;
  /** First step not done yet, if any. */
  next: (SetupStep & { status: StepStatus }) | undefined;
  markManual: (id: string, done: boolean) => void;
  dismiss: () => void;
  restore: () => void;
}

/**
 * Progress of the getting-started guide. Steps backed by a list are done when
 * the list has at least one row (so nothing is stored and it cannot drift);
 * "manual" steps and the dismissal live in localStorage per business.
 */
export function useSetupProgress(): SetupProgress {
  const { user } = useSession();
  const queryClient = useQueryClient();
  const tenantId = user?.activeTenantId ?? '';
  const visible = useMemo(
    () => setupSteps.filter((step) => canAccess(user, step.roles)),
    [user],
  );

  // Progress lives in the user's server-side metadata, so it follows them
  // across browsers and devices.
  const metadata = useQuery({
    queryKey: metadataKey,
    queryFn: async () =>
      parseResponse(metadataSchema, await userMetadataControllerGet()),
    enabled: tenantId !== '',
  });
  const all = metadata.data?.onboarding ?? {};
  const state = all[tenantId] ?? EMPTY;

  const save = useMutation({
    meta: { silent: true },
    mutationFn: async (next: Record<string, Stored>) =>
      userMetadataControllerSet({ key: 'onboarding', value: next }),
    onMutate: async (next) => {
      await queryClient.cancelQueries({ queryKey: metadataKey });
      queryClient.setQueryData(metadataKey, { onboarding: next });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: metadataKey }),
  });

  const update = useCallback(
    (patch: Partial<Stored>) => {
      save.mutate({ ...all, [tenantId]: { ...state, ...patch } });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [save, all, tenantId, state],
  );

  const results = useQueries({
    queries: visible.map((step) => {
      const detector = step.detect;
      if (detector === 'manual') {
        return { queryKey: ['setup', 'manual', step.id], enabled: false };
      }
      const counter = counters[detector];
      return {
        queryKey: [...counter.key, 'setup-count', detector],
        enabled: tenantId !== '',
        queryFn: async () =>
          parseResponse(totalSchema, await counter.fetch()).meta.total,
      };
    }),
  });

  const steps = visible.map((step, index) => {
    const total = step.detect === 'manual' ? 0 : results[index]?.data;
    const done =
      step.detect === 'manual'
        ? state.manualDone.includes(step.id)
        : typeof total === 'number' && total > 0;
    return { ...step, status: (done ? 'done' : 'pending') as StepStatus };
  });

  const isLoading =
    metadata.isPending ||
    results.some(
      (result, index) =>
        visible[index]?.detect !== 'manual' && result.isPending,
    );
  const doneCount = steps.filter((step) => step.status === 'done').length;
  const complete = steps
    .filter((step) => !step.optional)
    .every((step) => step.status === 'done');

  const markManual = (id: string, done: boolean) => {
    const rest = state.manualDone.filter((item) => item !== id);
    update({ manualDone: done ? [...rest, id] : rest });
  };

  return {
    steps,
    isLoading,
    doneCount,
    total: steps.length,
    complete,
    dismissed: state.dismissed,
    next: steps.find((step) => step.status === 'pending' && !step.optional),
    markManual,
    dismiss: () => update({ dismissed: true }),
    restore: () => update({ dismissed: false }),
  };
}
