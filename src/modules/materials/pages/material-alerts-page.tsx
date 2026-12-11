import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { materialUnitLabels, stockLevelLabels } from '@/shared/lib/labels';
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
import { materialAlertsQueryOptions } from '../api/queries';
import { alertsSearchSchema } from '../search';

export function MaterialAlertsPage() {
  const { search, setSearch } = useListSearch(alertsSearchSchema);
  const alerts = useQuery({
    ...materialAlertsQueryOptions({ page: search.page, pageSize: 20 }),
    placeholderData: keepPreviousData,
  });

  return (
    <section className="flex flex-col gap-6">
      <Link
        to="/materials"
        className="flex items-center gap-1 text-sm text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Materia prima
      </Link>
      <PageHeader
        title="Alertas de materia prima"
        description="Materiales agotados o bajo su mínimo, por sede."
      />
      <ListState
        isPending={alerts.isPending}
        error={alerts.error}
        isEmpty={alerts.data?.data.length === 0}
        emptyText="Ningún material está bajo su mínimo."
      >
        {alerts.data ? (
          <>
            <Card className="overflow-hidden">
              <Table>
                <caption className="sr-only">Materiales bajo mínimo</caption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Material</TableHead>
                    <TableHead>Sede</TableHead>
                    <TableHead className="text-right">Cantidad</TableHead>
                    <TableHead className="text-right">Mínimo</TableHead>
                    <TableHead>Nivel</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {alerts.data.data.map((alert) => (
                    <TableRow key={`${alert.materialId}-${alert.branchId}`}>
                      <TableCell className="font-semibold">
                        {alert.name}{' '}
                        <span className="text-muted-foreground">
                          ({alert.code})
                        </span>
                      </TableCell>
                      <TableCell>{alert.branchName}</TableCell>
                      <TableCell className="text-right">
                        {alert.quantity} {materialUnitLabels[alert.unit]}
                      </TableCell>
                      <TableCell className="text-right">
                        {alert.minStock}
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          label={stockLevelLabels[alert.level]}
                          tone={stockLevelTone[alert.level]}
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
