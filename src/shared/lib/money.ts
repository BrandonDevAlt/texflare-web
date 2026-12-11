/** The API sends money as integer cents in USD. Never use floats for money. */

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

export function formatCents(cents: number): string {
  if (!Number.isInteger(cents)) {
    throw new RangeError('Money must be an integer amount of cents');
  }
  return usd.format(cents / 100);
}

/** Converts text typed by the user ("25", "25.5", "25,50") to cents. */
export function parseToCents(text: string): number | undefined {
  const normalized = text.trim().replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    return undefined;
  }
  const [units = '0', decimals = ''] = normalized.split('.');
  return Number(units) * 100 + Number(decimals.padEnd(2, '0'));
}
