/**
 * Preview of an order total while it is being typed. The official numbers
 * are the backend's; this only helps the user before saving.
 */
export interface PreviewLine {
  priceCents: number;
  quantity: number;
}

export function previewTotals(
  lines: readonly PreviewLine[],
  discountCents: number,
) {
  const subtotalCents = lines.reduce(
    (sum, line) => sum + line.priceCents * line.quantity,
    0,
  );
  const discount = Math.min(Math.max(discountCents, 0), subtotalCents);
  return {
    subtotalCents,
    discountCents: discount,
    totalCents: subtotalCents - discount,
  };
}
