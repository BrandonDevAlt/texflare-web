import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { describeError } from '@/shared/api/error-message';
import {
  materialUnitLabels,
  productionStatusLabels,
} from '@/shared/lib/labels';
import { canAccess } from '@/shared/auth/can';
import { useSession } from '@/shared/auth/session-context';
import { formatDateTime } from '@/shared/lib/dates';
import { formatCents } from '@/shared/lib/money';
import { PageHeader } from '@/shared/layout/page-header';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { Card, CardHeader, CardTitle } from '@/shared/ui/card';
import { ListState } from '@/shared/ui/list-state';
import { productionStatusTone, StatusBadge } from '@/shared/ui/status-badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';
import { useCancelProduction, useStartProduction } from '../api/mutations';
import { productionQueryOptions } from '../api/queries';
import { CompleteForm } from '../components/complete-form';
import { ProductionForm } from '../components/production-form';

type Panel = 'edit' | 'complete' | 'cancel' | undefined;

export function ProductionDetailPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const { user } = useSession();
  const canManage = canAccess(user, ['admin', 'production']);
  const order = useQuery(productionQueryOptions(id));
  const start = useStartProduction();
  const cancel = useCancelProduction();
  const [panel, setPanel] = useState<Panel>();
  const [error, setError] = useState<string | undefined>();

  async function run(
    action: () => Promise<unknown>,
    byStatus: Record<number, string> = {},
  ) {
    setError(undefined);
    try {
      await action();
    } catch (cause) {
      setError(describeError(cause, byStatus));
    } finally {
      setPanel(undefined);
    }
  }

  return (
    <section className="flex flex-col gap-6">
      <Link
        to="/production-orders"
        search={{ page: 1 } as never}
        className="flex items-center gap-1 text-sm text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Producción
      </Link>
      <ListState
        isPending={order.isPending}
        error={order.error}
        isEmpty={false}
        emptyText=""
      >
        {order.data ? (
          <>
            <PageHeader
              title={`Orden OP-${order.data.id.slice(0, 8).toUpperCase()}`}
              description={`${order.data.branchName} · creada ${formatDateTime(order.data.createdAt)}`}
            />
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge
                label={productionStatusLabels[order.data.status]}
                tone={productionStatusTone[order.data.status]}
              />
              {order.data.startedAt ? (
                <span className="text-sm text-muted-foreground">
                  Iniciada {formatDateTime(order.data.startedAt)}
                </span>
              ) : null}
              {order.data.completedAt ? (
                <span className="text-sm text-muted-foreground">
                  Completada {formatDateTime(order.data.completedAt)}
                </span>
              ) : null}
            </div>
            {order.data.notes ? (
              <p className="text-sm text-muted-foreground">
                Notas: {order.data.notes}
              </p>
            ) : null}
            {error ? <Alert tone="error">{error}</Alert> : null}

            {canManage &&
            panel === undefined &&
            (order.data.status === 'planned' ||
              order.data.status === 'in_progress') ? (
              <div className="flex flex-wrap gap-2">
                {order.data.status === 'planned' ? (
                  <>
                    <Button
                      disabled={start.isPending}
                      onClick={() =>
                        void run(() => start.mutateAsync(id), {
                          409: 'No hay materia prima suficiente para iniciar la producción.',
                        })
                      }
                    >
                      Iniciar producción
                    </Button>
                    <Button variant="outline" onClick={() => setPanel('edit')}>
                      Editar orden
                    </Button>
                  </>
                ) : (
                  <Button onClick={() => setPanel('complete')}>
                    Completar producción
                  </Button>
                )}
                <Button variant="outline" onClick={() => setPanel('cancel')}>
                  Cancelar orden
                </Button>
              </div>
            ) : null}
            {panel === 'cancel' ? (
              <div className="flex items-center gap-2 text-sm">
                ¿Cancelar la orden? El material consumido se devuelve.
                <Button
                  variant="destructive"
                  disabled={cancel.isPending}
                  onClick={() => void run(() => cancel.mutateAsync(id))}
                >
                  Sí, cancelar
                </Button>
                <Button variant="outline" onClick={() => setPanel(undefined)}>
                  No
                </Button>
              </div>
            ) : null}
            {panel === 'edit' ? (
              <ProductionForm
                order={order.data}
                onDone={() => setPanel(undefined)}
                onCancel={() => setPanel(undefined)}
              />
            ) : null}
            {panel === 'complete' ? (
              <CompleteForm
                order={order.data}
                onDone={() => setPanel(undefined)}
              />
            ) : null}

            <Card>
              <CardHeader>
                <CardTitle>Prendas</CardTitle>
              </CardHeader>
              <div className="py-5">
                <Table>
                  <caption className="sr-only">Prendas de la orden</caption>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>Descripción</TableHead>
                      <TableHead className="text-right">Planificadas</TableHead>
                      <TableHead className="text-right">Producidas</TableHead>
                      <TableHead className="text-right">Defectuosas</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {order.data.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-semibold">
                          {item.description}
                        </TableCell>
                        <TableCell className="text-right">
                          {item.quantityPlanned}
                        </TableCell>
                        <TableCell className="text-right">
                          {item.quantityProduced ?? '—'}
                        </TableCell>
                        <TableCell className="text-right">
                          {item.quantityDefective ?? '—'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>

            {order.data.consumptions.length > 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>Materia prima consumida</CardTitle>
                </CardHeader>
                <div className="py-5">
                  <Table>
                    <caption className="sr-only">
                      Materia prima consumida
                    </caption>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead>Material</TableHead>
                        <TableHead className="text-right">Cantidad</TableHead>
                        <TableHead className="text-right">
                          Costo unitario
                        </TableHead>
                        <TableHead className="text-right">Costo</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {order.data.consumptions.map((row) => (
                        <TableRow key={row.materialId}>
                          <TableCell className="font-semibold">
                            {row.materialName}
                          </TableCell>
                          <TableCell className="text-right">
                            {row.quantity} {materialUnitLabels[row.unit]}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCents(row.unitCostCents)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCents(row.costCents)}
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow>
                        <TableHead
                          scope="row"
                          colSpan={3}
                          className="h-auto px-4 py-3 text-sm tracking-normal text-foreground normal-case"
                        >
                          Costo total de materia prima
                        </TableHead>
                        <TableCell className="text-right font-bold">
                          {formatCents(order.data.materialCostCents)}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </Card>
            ) : null}
          </>
        ) : null}
      </ListState>
    </section>
  );
}
