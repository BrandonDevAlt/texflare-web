import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from '@tanstack/react-router';
import { Plus, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { canAccess } from '@/shared/auth/can';
import { useSession } from '@/shared/auth/session-context';
import { DeleteAction, RecordError } from '@/shared/layout/delete-action';
import {
  RecordFormActions,
  RecordTabs,
  RecordView,
  SmartButton,
  useRecordEditor,
} from '@/shared/layout/record-view';
import {
  orderNumberLabel,
  orderStatusLabels,
  paymentStatusLabels,
} from '@/shared/lib/labels';
import { formatCents } from '@/shared/lib/money';
import { formatDate } from '@/shared/lib/dates';
import { Button } from '@/shared/ui/button';
import { FormStatusProvider } from '@/shared/ui/form-status';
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

const FORM_ID = 'customer-form';
const LIST = { to: '/customers', search: { page: 1, q: '' } };

export function CustomerDetailPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const { user } = useSession();
  const canManage = canAccess(user, ['admin', 'sales']);
  const navigate = useNavigate();
  const customer = useQuery(customerQueryOptions(id));
  const orders = useQuery(customerOrdersQueryOptions(id));
  const remove = useRemoveCustomer();
  const editor = useRecordEditor();
  const [tab, setTab] = useState('orders');
  const [error, setError] = useState<string | undefined>();
  const total = orders.data?.meta.total;

  return (
    <ListState
      isPending={customer.isPending}
      error={customer.error}
      isEmpty={false}
      emptyText=""
    >
      {customer.data ? (
        <RecordView
          breadcrumb={[
            { label: 'Clientes', ...LIST },
            { label: customer.data.name },
          ]}
          title={customer.data.name}
          subtitle={
            [customer.data.email, customer.data.phone]
              .filter(Boolean)
              .join(' · ') || 'Sin datos de contacto'
          }
          controls={
            canManage ? (
              <>
                <RecordFormActions
                  formId={FORM_ID}
                  dirty={editor.dirty}
                  pending={editor.pending}
                  onDiscard={editor.discard}
                />
                <Button variant="outline" asChild>
                  <Link to="/orders/new" search={{ customerId: id } as never}>
                    <Plus aria-hidden="true" />
                    Nuevo pedido
                  </Link>
                </Button>
                <DeleteAction
                  title={`¿Eliminar a ${customer.data.name}?`}
                  description="Sus pedidos anteriores se conservan."
                  pending={remove.isPending}
                  onError={setError}
                  onDelete={async () => {
                    await remove.mutateAsync(id);
                    editor.allowLeave();
                    await navigate({ ...LIST, search: LIST.search as never });
                  }}
                />
              </>
            ) : null
          }
          smartButtons={
            <SmartButton
              icon={ShoppingBag}
              count={total ?? '—'}
              label="Pedidos"
              onClick={() => setTab('orders')}
            />
          }
        >
          {editor.guard}
          <RecordError message={error} />
          <FormStatusProvider {...editor.status}>
            <CustomerForm
              key={`${customer.data.id}-${editor.resetKey}`}
              customer={customer.data}
              formId={FORM_ID}
              hideActions
              onDone={() => undefined}
            />
          </FormStatusProvider>
          <RecordTabs
            value={tab}
            onValueChange={setTab}
            tabs={[
              {
                id: 'orders',
                label: 'Pedidos',
                count: total ?? 0,
                content: (
                  <ListState
                    isPending={orders.isPending}
                    error={orders.error}
                    isEmpty={orders.data?.data.length === 0}
                    emptyText="Este cliente todavía no tiene pedidos."
                  >
                    {orders.data ? (
                      <Table>
                        <caption className="sr-only">
                          Pedidos del cliente
                        </caption>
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
                                  {orderNumberLabel(order.number)}
                                </Link>
                              </TableCell>
                              <TableCell>
                                {formatDate(order.createdAt)}
                              </TableCell>
                              <TableCell>
                                <StatusBadge
                                  label={orderStatusLabels[order.status]}
                                  tone={orderStatusTone[order.status]}
                                />
                              </TableCell>
                              <TableCell>
                                <StatusBadge
                                  label={
                                    paymentStatusLabels[order.paymentStatus]
                                  }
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
                ),
              },
            ]}
          />
        </RecordView>
      ) : null}
    </ListState>
  );
}
