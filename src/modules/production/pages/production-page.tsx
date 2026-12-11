import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import { productionStatuses } from '@/shared/api/entities';
import { canAccess } from '@/shared/auth/can';
import { useSession } from '@/shared/auth/session-context';
import { formatDateTime } from '@/shared/lib/dates';
import { productionStatusLabels } from '@/shared/lib/labels';
import { PageHeader } from '@/shared/layout/page-header';
import { useListSearch } from '@/shared/router/use-list-search';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { ListState } from '@/shared/ui/list-state';
import { Pagination } from '@/shared/ui/pagination';
import { SelectField } from '@/shared/ui/select-field';
import { productionStatusTone, StatusBadge } from '@/shared/ui/status-badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';
import { productionListQueryOptions } from '../api/queries';
import { productionSearchSchema } from '../search';

export function ProductionPage() {
  const { user } = useSession();
  const canManage = canAccess(user, ['admin', 'production']);
  const { search, setSearch } = useListSearch(productionSearchSchema);
  const orders = useQuery({
    ...productionListQueryOptions({
      page: search.page,
      pageSize: 20,
      ...(search.status ? { status: search.status } : {}),
    }),
    placeholderData: keepPreviousData,
  });

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title="Producción"
        description="Órdenes de producción: al iniciar consumen materia prima y al completar suman stock."
        actions={
          <>
            <Button variant="outline" asChild>
              <Link to="/recipes">Recetas</Link>
            </Button>
            {canManage ? (
              <Button variant="flare" asChild>
                <Link to="/production-orders/new">
                  <Plus aria-hidden="true" />
                  Nueva orden
                </Link>
              </Button>
            ) : null}
          </>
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
                  : (event.target.value as (typeof productionStatuses)[number]),
            })
          }
          options={productionStatuses.map((value) => ({
            value,
            label: productionStatusLabels[value],
          }))}
        />
      </div>
      <ListState
        isPending={orders.isPending}
        error={orders.error}
        isEmpty={orders.data?.data.length === 0}
        emptyText="No hay órdenes de producción con ese filtro."
      >
        {orders.data ? (
          <>
            <Card className="overflow-hidden">
              <Table>
                <caption className="sr-only">Órdenes de producción</caption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Orden</TableHead>
                    <TableHead>Sede</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Creada</TableHead>
                    <TableHead>Notas</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.data.data.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-semibold">
                        <Link
                          to="/production-orders/$id"
                          params={{ id: order.id }}
                          className="text-primary hover:underline"
                        >
                          OP-{order.id.slice(0, 8).toUpperCase()}
                        </Link>
                      </TableCell>
                      <TableCell>{order.branchName}</TableCell>
                      <TableCell>
                        <StatusBadge
                          label={productionStatusLabels[order.status]}
                          tone={productionStatusTone[order.status]}
                        />
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {formatDateTime(order.createdAt)}
                      </TableCell>
                      <TableCell>{order.notes ?? '—'}</TableCell>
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
