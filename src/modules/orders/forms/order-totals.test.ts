import { previewTotals } from './order-totals';

describe('previewTotals', () => {
  it('adds the lines and subtracts the discount', () => {
    const result = previewTotals(
      [
        { priceCents: 2500, quantity: 2 },
        { priceCents: 1000, quantity: 1 },
      ],
      500,
    );
    expect(result).toEqual({
      subtotalCents: 6000,
      discountCents: 500,
      totalCents: 5500,
    });
  });

  it('never lets the discount exceed the subtotal', () => {
    const result = previewTotals([{ priceCents: 1000, quantity: 1 }], 5000);
    expect(result.totalCents).toBe(0);
    expect(result.discountCents).toBe(1000);
  });

  it('returns zero for an empty order', () => {
    expect(previewTotals([], 0).totalCents).toBe(0);
  });
});
