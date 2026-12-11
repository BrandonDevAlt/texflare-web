import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import { deliveryStatuses } from '@/shared/api/entities';
import { canAccess } from '@/shared/auth/can';
import { useSession } from '@/shared/auth/session-context';
import { formatDateTime } from '@/shared/lib/dates';
import { deliveryStatusLabels } from '@/shared/lib/labels';
import { PageHeader } from '@/shared/layout/page-header';
import { useListSearch } from '@/shared/router/use-list-search';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { ListState } from '@/shared/ui/list-state';
import { Pagination } from '@/shared/ui/pagination';
import { SelectField } from '@/shared/ui/select-field';
import { deliveryStatusTone, StatusBadge } from '@/shared/ui/status-badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';
import { deliveriesQueryOptions } from '../api/queries';
import { deliveriesSearchSchema } from '../search';

export function DeliveriesPage() {
  const { user } = useSession();
  const canCreate = canAccess(user, ['admin', 'sales']);
  const { search, setSearch } = useListSearch(deliveriesSearchSchema);
  const deliveries = useQuery({
    ...deliveriesQueryOptions({
      page: search.page,
      pageSize: 20,
      ...(search.status ? { status: search.status } : {}),
    }),
    placeholderData: keepPreviousData,
  });

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title="Entregas"
        description="Despacho de pedidos y confirmación de recepción."
        actions={
          canCreate ? (
            <Button variant="flare" asChild>
              <Link to="/deliveries/new" search={{} as never}>
                <Plus aria-hidden="true" />
                Nueva entrega
              </Link>
            </Button>
          ) : null
        }
      />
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
                  : (event.target.value as (typeof deliveryStatuses)[number]),
            })
          }
          options={deliveryStatuses.map((value) => ({
            value,
            label: deliveryStatusLabels[value],
          }))}
        />
      </div>
      <ListState
        isPending={deliveries.isPending}
        error={deliveries.error}
        isEmpty={deliveries.data?.data.length === 0}
        emptyText="No hay entregas con ese filtro."
      >
        {deliveries.data ? (
          <>
            <Card className="overflow-hidden">
              <Table>
                <caption className="sr-only">Entregas</caption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Pedido</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Repartidor</TableHead>
                    <TableHead>Ruta</TableHead>
                    <TableHead>Programada</TableHead>
                    <TableHead>Estado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {deliveries.data.data.map((delivery) => (
                    <TableRow key={delivery.id}>
                      <TableCell className="font-bold whitespace-nowrap">
                        <Link
                          to="/deliveries/$id"
                          params={{ id: delivery.id }}
                          className="text-primary hover:underline"
                        >
                          #{delivery.orderNumber}
                        </Link>
                      </TableCell>
                      <TableCell>
                        {delivery.customerName ?? 'Sin cliente'}
                      </TableCell>
                      <TableCell>
                        {delivery.courierEmail ?? 'Sin asignar'}
                      </TableCell>
                      <TableCell>{delivery.route ?? '—'}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        {delivery.scheduledFor
                          ? formatDateTime(delivery.scheduledFor)
                          : '—'}
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          label={deliveryStatusLabels[delivery.status]}
                          tone={deliveryStatusTone[delivery.status]}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
            <Pagination
              meta={deliveries.data.meta}
              onPageChange={(page) => setSearch({ page })}
            />
          </>
        ) : null}
      </ListState>
    </section>
  );
}
