import { Link } from '@tanstack/react-router';
import type { Delivery } from '@/shared/api/entities';
import { formatDateTime } from '@/shared/lib/dates';
import { deliveryStatusLabels } from '@/shared/lib/labels';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/ui/card';
import { deliveryStatusTone, StatusBadge } from '@/shared/ui/status-badge';

const ACTIVE = ['pending', 'assigned', 'in_transit'] as const;

export function ActiveDeliveries({
  deliveries,
}: {
  deliveries: readonly Delivery[];
}) {
  const active = deliveries
    .filter((delivery) =>
      (ACTIVE as readonly string[]).includes(delivery.status),
    )
    .slice(0, 5);
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle>Entregas activas</CardTitle>
        <CardDescription>{active.length} por completar</CardDescription>
      </CardHeader>
      <CardContent>
        {active.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No hay entregas pendientes.
          </p>
        ) : (
          <ul className="flex flex-col gap-4">
            {active.map((delivery) => (
              <li
                key={delivery.id}
                className="flex items-start justify-between gap-2"
              >
                <div>
                  <Link
                    to="/deliveries/$id"
                    params={{ id: delivery.id }}
                    className="text-sm font-semibold hover:underline"
                  >
                    Pedido #{delivery.orderNumber} ·{' '}
                    {delivery.customerName ?? 'Sin cliente'}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {delivery.courierEmail ?? 'Sin asignar'}
                    {delivery.scheduledFor
                      ? ` · ${formatDateTime(delivery.scheduledFor)}`
                      : ''}
                  </p>
                </div>
                <StatusBadge
                  label={deliveryStatusLabels[delivery.status]}
                  tone={deliveryStatusTone[delivery.status]}
                />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
