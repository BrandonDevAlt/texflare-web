import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from '@tanstack/react-router';
import { ArrowLeft, Printer } from 'lucide-react';
import { useState } from 'react';
import { describeError } from '@/shared/api/error-message';
import { canAccess } from '@/shared/auth/can';
import { useSession } from '@/shared/auth/session-context';
import { formatDateTime } from '@/shared/lib/dates';
import {
  orderStatusLabels,
  paymentMethodLabels,
  paymentStatusLabels,
  orderNumberLabel,
} from '@/shared/lib/labels';
import { formatCents } from '@/shared/lib/money';
import { PageHeader } from '@/shared/layout/page-header';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { ListState } from '@/shared/ui/list-state';
import {
  orderStatusTone,
  paymentStatusTone,
  StatusBadge,
} from '@/shared/ui/status-badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';
import {
  useCancelOrder,
  useConfirmOrder,
  useDeliverOrder,
} from '../api/mutations';
import { orderQueryOptions } from '../api/queries';
import { ExchangeForm, PaymentForm } from '../components/order-actions';
import { OrderForm } from '../components/order-form';

type Panel = 'edit' | 'pay' | 'exchange' | 'cancel' | undefined;

export function OrderDetailPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const { user } = useSession();
  const canManage = canAccess(user, ['admin', 'sales']);
  const canAuthorize = canAccess(user, ['admin']);
  const order = useQuery(orderQueryOptions(id));
  const confirm = useConfirmOrder();
  const cancel = useCancelOrder();
  const deliver = useDeliverOrder();
  const [panel, setPanel] = useState<Panel>();
  const [error, setError] = useState<string | undefined>();

  async function run(
    action: () => Promise<unknown>,
    fallback: Record<number, string> = {},
  ) {
    setError(undefined);
    try {
      await action();
      setPanel(undefined);
    } catch (cause) {
      setError(describeError(cause, fallback));
      setPanel(undefined);
    }
  }

  return (
    <section className="flex flex-col gap-6">
      <Link
        to="/orders"
        search={{ page: 1 } as never}
        className="flex items-center gap-1 text-sm text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Pedidos
      </Link>
      <ListState
        isPending={order.isPending}
        error={order.error}
        isEmpty={false}
        emptyText=""
      >
        {order.data
          ? (() => {
              const data = order.data;
              const isDraft = data.status === 'draft';
              const isConfirmed = data.status === 'confirmed';
              const hasBalance = data.balanceCents > 0;
              return (
                <>
                  <PageHeader
                    title={`Pedido ${orderNumberLabel(data.number)}`}
                    description={`${data.customerName ?? 'Sin cliente'} · ${data.branchName} · creado ${formatDateTime(data.createdAt)}`}
                    actions={
                      <>
                        {!isDraft && data.status !== 'cancelled' ? (
                          <Button variant="outline" asChild>
                            <Link to="/orders/$id/receipt" params={{ id }}>
                              <Printer aria-hidden="true" />
                              Comprobante
                            </Link>
                          </Button>
                        ) : null}
                        {isConfirmed && canManage ? (
                          <Button variant="outline" asChild>
                            <Link
                              to="/deliveries/new"
                              search={{ orderId: id } as never}
                            >
                              Crear entrega
                            </Link>
                          </Button>
                        ) : null}
                      </>
                    }
                  />
                  <div className="flex flex-wrap items-center gap-3">
                    <StatusBadge
                      label={orderStatusLabels[data.status]}
                      tone={orderStatusTone[data.status]}
                    />
                    <StatusBadge
                      label={paymentStatusLabels[data.paymentStatus]}
                      tone={paymentStatusTone[data.paymentStatus]}
                    />
                  </div>
                  {error ? <Alert tone="error">{error}</Alert> : null}

                  {canManage &&
                  (isDraft || isConfirmed || data.status === 'delivered') &&
                  panel !== 'edit' ? (
                    <div className="flex flex-wrap items-center gap-2">
                      {isDraft ? (
                        <>
                          <Button
                            disabled={confirm.isPending}
                            onClick={() =>
                              void run(() => confirm.mutateAsync(id), {
                                409: 'No hay stock suficiente para confirmar el pedido.',
                              })
                            }
                          >
                            Confirmar pedido
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => setPanel('edit')}
                          >
                            Editar borrador
                          </Button>
                        </>
                      ) : null}
                      {isConfirmed && hasBalance ? (
                        <Button onClick={() => setPanel('pay')}>
                          Registrar pago
                        </Button>
                      ) : null}
                      {isConfirmed && !hasBalance ? (
                        <Button
                          disabled={deliver.isPending}
                          onClick={() =>
                            void run(() =>
                              deliver.mutateAsync({ id, authorized: false }),
                            )
                          }
                        >
                          Marcar como entregado
                        </Button>
                      ) : null}
                      {isConfirmed && hasBalance && canAuthorize ? (
                        <Button
                          variant="outline"
                          disabled={deliver.isPending}
                          onClick={() =>
                            void run(() =>
                              deliver.mutateAsync({ id, authorized: true }),
                            )
                          }
                        >
                          Entregar con saldo autorizado
                        </Button>
                      ) : null}
                      {isConfirmed || data.status === 'delivered' ? (
                        <Button
                          variant="outline"
                          onClick={() => setPanel('exchange')}
                        >
                          Cambio por talle o color
                        </Button>
                      ) : null}
                      {isDraft || isConfirmed ? (
                        panel === 'cancel' ? (
                          <span className="flex items-center gap-2 text-sm">
                            ¿Cancelar el pedido?
                            <Button
                              variant="destructive"
                              disabled={cancel.isPending}
                              onClick={() =>
                                void run(() => cancel.mutateAsync(id), {
                                  409: 'No se puede cancelar un pedido con pagos registrados.',
                                })
                              }
                            >
                              Sí, cancelar
                            </Button>
                            <Button
                              variant="outline"
                              onClick={() => setPanel(undefined)}
                            >
                              No
                            </Button>
                          </span>
                        ) : (
                          <Button
                            variant="outline"
                            onClick={() => setPanel('cancel')}
                          >
                            Cancelar pedido
                          </Button>
                        )
                      ) : null}
                    </div>
                  ) : null}

                  {panel === 'edit' ? (
                    <OrderForm
                      order={data}
                      onDone={() => setPanel(undefined)}
                      onCancel={() => setPanel(undefined)}
                    />
                  ) : null}
                  {panel === 'pay' ? (
                    <PaymentForm
                      order={data}
                      onDone={() => setPanel(undefined)}
                    />
                  ) : null}
                  {panel === 'exchange' ? (
                    <ExchangeForm
                      order={data}
                      onDone={() => setPanel(undefined)}
                    />
                  ) : null}

                  <Card>
                    <CardHeader>
                      <CardTitle>Ítems</CardTitle>
                    </CardHeader>
                    <div className="py-5">
                      <Table>
                        <caption className="sr-only">Ítems del pedido</caption>
                        <TableHeader>
                          <TableRow className="hover:bg-transparent">
                            <TableHead>Descripción</TableHead>
                            <TableHead className="text-right">
                              Cantidad
                            </TableHead>
                            <TableHead className="text-right">
                              Cambiados
                            </TableHead>
                            <TableHead className="text-right">Precio</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {data.items.map((item) => (
                            <TableRow key={item.id}>
                              <TableCell className="font-semibold">
                                {item.description}
                              </TableCell>
                              <TableCell className="text-right">
                                {item.quantity}
                              </TableCell>
                              <TableCell className="text-right">
                                {item.exchangedQuantity}
                              </TableCell>
                              <TableCell className="text-right">
                                {formatCents(item.unitPriceCents)}
                              </TableCell>
                              <TableCell className="text-right">
                                {formatCents(item.lineTotalCents)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </Card>

                  <div className="grid gap-6 lg:grid-cols-2">
                    <Card>
                      <CardHeader>
                        <CardTitle>Totales</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <dl className="grid grid-cols-2 gap-2 text-sm">
                          <dt className="text-muted-foreground">Subtotal</dt>
                          <dd className="text-right tabular-nums">
                            {formatCents(data.subtotalCents)}
                          </dd>
                          <dt className="text-muted-foreground">Descuento</dt>
                          <dd className="text-right tabular-nums">
                            −{formatCents(data.discountCents)}
                          </dd>
                          <dt className="font-bold">Total</dt>
                          <dd className="text-right font-display text-lg font-extrabold tabular-nums">
                            {formatCents(data.totalCents)}
                          </dd>
                          <dt className="text-muted-foreground">Pagado</dt>
                          <dd className="text-right tabular-nums">
                            {formatCents(data.paidCents)}
                          </dd>
                          <dt className="font-bold">Saldo</dt>
                          <dd className="text-right font-bold tabular-nums">
                            {formatCents(data.balanceCents)}
                          </dd>
                        </dl>
                        {data.notes ? (
                          <p className="mt-4 text-sm text-muted-foreground">
                            Notas: {data.notes}
                          </p>
                        ) : null}
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader>
                        <CardTitle>Pagos</CardTitle>
                      </CardHeader>
                      <CardContent>
                        {data.payments.length === 0 ? (
                          <p className="text-sm text-muted-foreground">
                            Todavía no hay pagos.
                          </p>
                        ) : (
                          <ul className="flex flex-col gap-2 text-sm">
                            {data.payments.map((payment) => (
                              <li
                                key={payment.id}
                                className="flex justify-between gap-3"
                              >
                                <span>
                                  {paymentMethodLabels[payment.method]}
                                  {payment.reference
                                    ? ` · ${payment.reference}`
                                    : ''}
                                  <span className="block text-xs text-muted-foreground">
                                    {formatDateTime(payment.paidAt)}
                                  </span>
                                </span>
                                <span className="font-semibold tabular-nums">
                                  {formatCents(payment.amountCents)}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </>
              );
            })()
          : null}
      </ListState>
    </section>
  );
}
