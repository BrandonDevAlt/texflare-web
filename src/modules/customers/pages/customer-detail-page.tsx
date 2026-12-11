import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { describeError } from '@/shared/api/error-message';
import { canAccess } from '@/shared/auth/can';
import { useSession } from '@/shared/auth/session-context';
import { PageHeader } from '@/shared/layout/page-header';
import { orderStatusLabels, paymentStatusLabels } from '@/shared/lib/labels';
import { formatCents } from '@/shared/lib/money';
import { formatDate } from '@/shared/lib/dates';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { Card, CardHeader, CardTitle } from '@/shared/ui/card';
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
import { useRemoveCustomer } from '../api/mutations';
import {
  customerOrdersQueryOptions,
  customerQueryOptions,
} from '../api/queries';
import { CustomerForm } from '../components/customer-form';

export function CustomerDetailPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const { user } = useSession();
  const canManage = canAccess(user, ['admin', 'sales']);
  const navigate = useNavigate();
  const customer = useQuery(customerQueryOptions(id));
  const orders = useQuery(customerOrdersQueryOptions(id));
  const remove = useRemoveCustomer();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | undefined>();

  async function confirmRemove() {
    setError(undefined);
    try {
      await remove.mutateAsync(id);
      await navigate({ to: '/customers', search: { page: 1, q: '' } as never });
    } catch (cause) {
      setConfirming(false);
      setError(describeError(cause));
    }
  }

  return (
    <section className="flex flex-col gap-6">
      <Link
        to="/customers"
        search={{ page: 1, q: '' } as never}
        className="flex items-center gap-1 text-sm text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Clientes
      </Link>
      <ListState
        isPending={customer.isPending}
        error={customer.error}
        isEmpty={false}
        emptyText=""
      >
        {customer.data ? (
          <>
            <PageHeader
              title={customer.data.name}
              description={
                [customer.data.email, customer.data.phone]
                  .filter(Boolean)
                  .join(' · ') || 'Sin datos de contacto'
              }
              actions={
                canManage ? (
                  confirming ? (
                    <span className="flex items-center gap-2 text-sm">
                      ¿Eliminar este cliente?
                      <Button
                        variant="destructive"
                        disabled={remove.isPending}
                        onClick={() => void confirmRemove()}
                      >
                        Sí, eliminar
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setConfirming(false)}
                      >
                        No
                      </Button>
                    </span>
                  ) : (
                    <>
                      <Button
                        variant="outline"
                        onClick={() => setEditing(true)}
                      >
                        Editar
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setConfirming(true)}
                      >
                        Eliminar
                      </Button>
                    </>
                  )
                ) : null
              }
            />
            {error ? <Alert tone="error">{error}</Alert> : null}
            {editing ? (
              <CustomerForm
                customer={customer.data}
                onDone={() => setEditing(false)}
              />
            ) : null}
            <Card>
              <CardHeader>
                <CardTitle>Pedidos del cliente</CardTitle>
              </CardHeader>
              <div className="py-5">
                <ListState
                  isPending={orders.isPending}
                  error={orders.error}
                  isEmpty={orders.data?.data.length === 0}
                  emptyText="Este cliente todavía no tiene pedidos."
                >
                  {orders.data ? (
                    <Table>
                      <caption className="sr-only">Pedidos del cliente</caption>
                      <TableHeader>
                        <TableRow className="hover:bg-transparent">
                          <TableHead>Pedido</TableHead>
                          <TableHead>Fecha</TableHead>
                          <TableHead>Estado</TableHead>
                          <TableHead>Pago</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {orders.data.data.map((order) => (
                          <TableRow key={order.id}>
                            <TableCell className="font-semibold">
                              <Link
                                to="/orders/$id"
                                params={{ id: order.id }}
                                className="text-primary hover:underline"
                              >
                                #{order.number}
                              </Link>
                            </TableCell>
                            <TableCell>{formatDate(order.createdAt)}</TableCell>
                            <TableCell>
                              <StatusBadge
                                label={orderStatusLabels[order.status]}
                                tone={orderStatusTone[order.status]}
                              />
                            </TableCell>
                            <TableCell>
                              <StatusBadge
                                label={paymentStatusLabels[order.paymentStatus]}
                                tone={paymentStatusTone[order.paymentStatus]}
                              />
                            </TableCell>
                            <TableCell className="text-right">
                              {formatCents(order.totalCents)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : null}
                </ListState>
              </div>
            </Card>
          </>
        ) : null}
      </ListState>
    </section>
  );
}
