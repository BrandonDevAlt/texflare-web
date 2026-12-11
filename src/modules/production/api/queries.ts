import { queryOptions } from '@tanstack/react-query';
import {
  productionControllerGet,
  productionControllerList,
  recipesControllerGet,
} from '@/shared/api/generated/endpoints';
import type { ProductionControllerListParams } from '@/shared/api/generated/models';
import {
  productionDetailSchema,
  productionPageSchema,
  recipeSchema,
} from '@/shared/api/entities';
import { queryKeys } from '@/shared/api/query-keys';
import { parseResponse } from '@/shared/api/response-schemas';

export function productionListQueryOptions(
  params: ProductionControllerListParams,
) {
  return queryOptions({
    queryKey: [...queryKeys.production, 'list', params],
    queryFn: async () =>
      parseResponse(
        productionPageSchema,
        await productionControllerList(params),
      ),
  });
}

export function productionQueryOptions(id: string) {
  return queryOptions({
    queryKey: [...queryKeys.production, 'detail', id],
    queryFn: async () =>
      parseResponse(productionDetailSchema, await productionControllerGet(id)),
  });
}

export function recipeQueryOptions(variantId: string) {
  return queryOptions({
    queryKey: [...queryKeys.production, 'recipe', variantId],
    queryFn: async () =>
      parseResponse(recipeSchema, await recipesControllerGet(variantId)),
  });
}
