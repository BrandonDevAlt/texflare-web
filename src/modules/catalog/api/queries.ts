import { queryOptions } from '@tanstack/react-query';
import {
  productsControllerGet,
  productsControllerList,
  variantsControllerList,
} from '@/shared/api/generated/endpoints';
import {
  productDetailSchema,
  productPageSchema,
  variantPageSchema,
} from '@/shared/api/entities';
import { queryKeys } from '@/shared/api/query-keys';
import { parseResponse } from '@/shared/api/response-schemas';

export function productsQueryOptions(params: {
  page: number;
  pageSize: number;
  q?: string;
}) {
  return queryOptions({
    queryKey: [...queryKeys.catalog, 'products', params],
    queryFn: async () =>
      parseResponse(
        productPageSchema,
        await productsControllerList({
          ...params,
          q: params.q ? params.q : undefined,
        }),
      ),
  });
}

export function productQueryOptions(id: string) {
  return queryOptions({
    queryKey: [...queryKeys.catalog, 'product', id],
    queryFn: async () =>
      parseResponse(productDetailSchema, await productsControllerGet(id)),
  });
}

export function variantsQueryOptions(params: {
  page: number;
  pageSize: number;
  q?: string;
}) {
  return queryOptions({
    queryKey: [...queryKeys.catalog, 'variants', params],
    queryFn: async () =>
      parseResponse(
        variantPageSchema,
        await variantsControllerList({
          ...params,
          q: params.q ? params.q : undefined,
        }),
      ),
  });
}
