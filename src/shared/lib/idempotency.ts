/** One key per form attempt: reuse it when the user resubmits after a network error. */
export function newIdempotencyKey(): string {
  return crypto.randomUUID();
}
