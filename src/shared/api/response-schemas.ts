import { z } from 'zod';
import { paginationMetaSchema } from './pagination';

/**
 * The OpenAPI does not declare response bodies yet (generated as `void`), so
 * the responses used by the app are validated here, at the edge, with Zod.
 * When the backend documents a response, delete the schema and use the type.
 */
export function pageSchema<T extends z.ZodType>(item: T) {
  return z.object({ data: z.array(item), meta: paginationMetaSchema });
}

export function parseResponse<S extends z.ZodType>(
  schema: S,
  response: { data: unknown },
): z.infer<S> {
  return schema.parse(response.data);
}

export const branchSchema = z.object({
  id: z.string(),
  name: z.string(),
  code: z.string(),
  address: z.string().nullable(),
  isActive: z.boolean(),
});

export type Branch = z.infer<typeof branchSchema>;
