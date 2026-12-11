import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { stockLevelLabels } from '@/shared/lib/labels';
import { PageHeader } from '@/shared/layout/page-header';
import { useListSearch } from '@/shared/router/use-list-search';
import { Card } from '@/shared/ui/card';
import { ListState } from '@/shared/ui/list-state';
import { Pagination } from '@/shared/ui/pagination';
import { stockLevelTone, StatusBadge } from '@/shared/ui/status-badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';
import { inventoryAlertsQueryOptions } from '../api/queries';
import { alertsSearchSchema } from '../search';

export function InventoryAlertsPage() {
  const { search, setSearch } = useListSearch(alertsSearchSchema);
  const alerts = useQuery({
    ...inventoryAlertsQueryOptions({ page: search.page, pageSize: 20 }),
    placeholderData: keepPreviousData,
  });

  return (
    <section className="flex flex-col gap-6">
      <Link
        to="/inventory"
        search={{ page: 1, q: '', branchId: '' } as never}
        className="flex items-center gap-1 text-sm text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Inventario
      </Link>
      <PageHeader
        title="Alertas de inventario"
        description="Variantes agotadas o bajo su mínimo, por sede."
      />
      <ListState
        isPending={alerts.isPending}
        error={alerts.error}
        isEmpty={alerts.data?.data.length === 0}
        emptyText="Ninguna variante está bajo su mínimo."
      >
        {alerts.data ? (
          <>
            <Card className="overflow-hidden">
              <Table>
                <caption className="sr-only">Variantes bajo mínimo</caption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>SKU</TableHead>
                    <TableHead>Modelo</TableHead>
                    <TableHead>Sede</TableHead>
                    <TableHead className="text-right">Cantidad</TableHead>
                    <TableHead className="text-right">Mínimo</TableHead>
                    <TableHead>Nivel</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {alerts.data.data.map((row) => (
                    <TableRow key={`${row.variantId}-${row.branchId}`}>
                      <TableCell className="font-semibold">{row.sku}</TableCell>
                      <TableCell>
                        {row.productName} · {row.size} · {row.color}
                      </TableCell>
                      <TableCell>{row.branchName}</TableCell>
                      <TableCell className="text-right">
                        {row.quantity}
                      </TableCell>
                      <TableCell className="text-right">
                        {row.minStock}
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          label={stockLevelLabels[row.level]}
                          tone={stockLevelTone[row.level]}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
            <Pagination
              meta={alerts.data.meta}
              onPageChange={(page) => setSearch({ page })}
            />
          </>
        ) : null}
      </ListState>
    </section>
  );
}
