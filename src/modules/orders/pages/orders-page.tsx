import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import { orderStatuses, paymentStatuses } from '@/shared/api/entities';
import { canAccess } from '@/shared/auth/can';
import { useSession } from '@/shared/auth/session-context';
import { formatDate } from '@/shared/lib/dates';
import {
  orderNumberLabel,
  orderStatusLabels,
  paymentStatusLabels,
} from '@/shared/lib/labels';
import { formatCents } from '@/shared/lib/money';
import { PageHeader } from '@/shared/layout/page-header';
import { useListSearch } from '@/shared/router/use-list-search';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { ListState } from '@/shared/ui/list-state';
import { Pagination } from '@/shared/ui/pagination';
import { SelectField } from '@/shared/ui/select-field';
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
import { ordersQueryOptions } from '../api/queries';
import { ordersSearchSchema } from '../search';

export function OrdersPage() {
  const { user } = useSession();
  const canManage = canAccess(user, ['admin', 'sales']);
  const { search, setSearch } = useListSearch(ordersSearchSchema);
  const orders = useQuery({
    ...ordersQueryOptions({
      page: search.page,
      pageSize: 20,
      ...(search.status ? { status: search.status } : {}),
      ...(search.paymentStatus ? { paymentStatus: search.paymentStatus } : {}),
    }),
    placeholderData: keepPreviousData,
  });

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title="Pedidos y ventas"
        description="Desde el borrador hasta la entrega y el cobro."
        actions={
          canManage ? (
            <Button variant="flare" asChild>
              <Link to="/orders/new" search={{} as never}>
                <Plus aria-hidden="true" />
                Nuevo pedido
              </Link>
            </Button>
          ) : null
        }
      />
      <div className="flex flex-wrap gap-4">
        <div className="w-56">
          <SelectField
            label="Estado"
            placeholder="Todos"
            value={search.status ?? ''}
            onChange={(event) =>
              setSearch({
                status:
                  event.target.value === ''
                    ? undefined
                    : (event.target.value as (typeof orderStatuses)[number]),
              })
            }
            options={orderStatuses.map((value) => ({
              value,
              label: orderStatusLabels[value],
            }))}
          />
        </div>
        <div className="w-56">
          <SelectField
            label="Pago"
            placeholder="Todos"
            value={search.paymentStatus ?? ''}
            onChange={(event) =>
              setSearch({
                paymentStatus:
                  event.target.value === ''
                    ? undefined
                    : (event.target.value as (typeof paymentStatuses)[number]),
              })
            }
            options={paymentStatuses.map((value) => ({
              value,
              label: paymentStatusLabels[value],
            }))}
          />
        </div>
      </div>
      <ListState
        isPending={orders.isPending}
        error={orders.error}
        isEmpty={orders.data?.data.length === 0}
        emptyText="No hay pedidos con ese filtro."
      >
        {orders.data ? (
          <>
            <Card className="overflow-hidden">
              <Table>
                <caption className="sr-only">Pedidos</caption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Pedido</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Sede</TableHead>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Pago</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Saldo</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.data.data.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-bold whitespace-nowrap">
                        <Link
                          to="/orders/$id"
                          params={{ id: order.id }}
                          className="text-primary hover:underline"
                        >
                          {orderNumberLabel(order.number)}
                        </Link>
                      </TableCell>
                      <TableCell>
                        {order.customerName ?? 'Sin cliente'}
                      </TableCell>
                      <TableCell>{order.branchName}</TableCell>
                      <TableCell className="whitespace-nowrap">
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
                          label={paymentStatusLabels[order.paymentStatus]}
                          tone={paymentStatusTone[order.paymentStatus]}
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCents(order.totalCents)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCents(order.balanceCents)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
            <Pagination
              meta={orders.data.meta}
              onPageChange={(page) => setSearch({ page })}
            />
          </>
        ) : null}
      </ListState>
    </section>
  );
}
