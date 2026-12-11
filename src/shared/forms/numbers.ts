import { parseToCents } from '../lib/money';

/** Integer count typed in a form field; empty or invalid is `undefined`. */
export function parseCount(text: string): number | undefined {
  const normalized = text.trim();
  return /^\d+$/.test(normalized) ? Number(normalized) : undefined;
}

/** Quantity with up to 3 decimals (raw materials). */
export function parseQuantity(text: string): number | undefined {
  const normalized = text.trim().replace(',', '.');
  if (!/^\d+(\.\d{1,3})?$/.test(normalized)) {
    return undefined;
  }
  return Number(normalized);
}

export { parseToCents };

/** Cents back to the text of an input ("25.50"). */
export function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2);
}
