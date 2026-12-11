import { Badge, type BadgeProps } from './badge';

export type StatusTone = NonNullable<BadgeProps['tone']>;

/** Status with visible text and a dot; the color never carries the meaning alone. */
export function StatusBadge({
  label,
  tone,
}: {
  label: string;
  tone: StatusTone;
}) {
  return (
    <Badge tone={tone} dot>
      {label}
    </Badge>
  );
}

export const orderStatusTone = {
  draft: 'neutral',
  confirmed: 'info',
  delivered: 'success',
  cancelled: 'danger',
} as const satisfies Record<string, StatusTone>;

export const paymentStatusTone = {
  unpaid: 'danger',
  partial: 'warning',
  paid: 'success',
} as const satisfies Record<string, StatusTone>;

export const productionStatusTone = {
  planned: 'neutral',
  in_progress: 'warning',
  completed: 'success',
  cancelled: 'danger',
} as const satisfies Record<string, StatusTone>;

export const deliveryStatusTone = {
  pending: 'neutral',
  assigned: 'info',
  in_transit: 'warning',
  delivered: 'success',
  failed: 'danger',
  cancelled: 'danger',
} as const satisfies Record<string, StatusTone>;

export const stockLevelTone = {
  ok: 'success',
  low: 'warning',
  out: 'danger',
} as const satisfies Record<string, StatusTone>;
