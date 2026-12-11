import { useQuery } from '@tanstack/react-query';
import { formatCents } from '@/shared/lib/money';
import {
  deliveryStatusLabels,
  orderStatusLabels,
  productionStatusLabels,
} from '@/shared/lib/labels';
import { PageHeader } from '@/shared/layout/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { ListState } from '@/shared/ui/list-state';
import { operationsReportQueryOptions } from '../api/queries';
import { ReportNav } from '../components/report-nav';

function Counts({
  title,
  rows,
}: {
  title: string;
  rows: readonly (readonly [string, number])[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-2">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}

export function OperationsReportPage() {
  const report = useQuery(operationsReportQueryOptions());
  const data = report.data;
  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title="Reporte de operación"
        description="Cuántos pedidos, entregas y órdenes hay en cada estado."
      />
      <ReportNav />
      <ListState
        isPending={report.isPending}
        error={report.error}
        isEmpty={false}
        emptyText=""
      >
        {data ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <Counts
              title="Pedidos"
              rows={(
                ['draft', 'confirmed', 'delivered', 'cancelled'] as const
              ).map(
                (key) => [orderStatusLabels[key], data.orders[key]] as const,
              )}
            />
            <Counts
              title="Cobros pendientes"
              rows={[
                ['Pedidos confirmados', data.pendingPayments.confirmedOrders],
                ['Sin pago', data.pendingPayments.unpaid],
                ['Pago parcial', data.pendingPayments.partial],
                ['Sin entrega', data.pendingPayments.confirmedWithoutDelivery],
              ]}
            />
            <Counts
              title="Entregas"
              rows={(
                [
                  'pending',
                  'assigned',
                  'in_transit',
                  'delivered',
                  'failed',
                  'cancelled',
                ] as const
              ).map(
                (key) =>
                  [deliveryStatusLabels[key], data.deliveries[key]] as const,
              )}
            />
            <Counts
              title="Producción"
              rows={(
                ['planned', 'in_progress', 'completed', 'cancelled'] as const
              ).map(
                (key) =>
                  [productionStatusLabels[key], data.production[key]] as const,
              )}
            />
            <p className="text-sm text-muted-foreground lg:col-span-2">
              Saldo por cobrar:{' '}
              <strong className="text-foreground">
                {formatCents(data.pendingPayments.balanceCents)}
              </strong>
            </p>
          </div>
        ) : null}
      </ListState>
    </section>
  );
}
