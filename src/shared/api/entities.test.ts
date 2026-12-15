import { describeError } from './error-message';
import { orderSummarySchema } from './entities';
import { orderNumberLabel } from '../lib/labels';

const draft = {
  id: '7e6f6128-d32a-4455-9e84-246dd40efa89',
  number: null,
  status: 'draft',
  branchId: '4e745099-f7c6-421e-b1cb-554feeae05b6',
  branchName: 'Brandon',
  customerId: 'acfcd5e3-2673-4a08-a6e1-2dfc9ddb98e2',
  customerName: 'Juanito segundo',
  subtotalCents: 1500,
  discountCents: 100,
  totalCents: 1400,
  paidCents: 0,
  notes: null,
  confirmedAt: null,
  deliveredAt: null,
  deliveryAuthorizedBy: null,
  cancelledAt: null,
  createdAt: '2026-12-15T04:33:31.356Z',
  balanceCents: 1400,
  paymentStatus: 'unpaid',
};

describe('order summary', () => {
  it('accepts a draft, which has no number until it is confirmed', () => {
    const parsed = orderSummarySchema.parse(draft);
    expect(orderNumberLabel(parsed.number)).toBe('Borrador');
    expect(orderNumberLabel(12)).toBe('#12');
  });

  it('does not report a malformed response as a connection problem', () => {
    const result = orderSummarySchema.safeParse({ ...draft, status: 'x' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(describeError(result.error)).toMatch(/formato esperado/);
    }
  });
});
