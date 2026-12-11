import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/shared/layout/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { ListState } from '@/shared/ui/list-state';
import { inventoryReportQueryOptions } from '../api/queries';
import { ReportNav } from '../components/report-nav';

function Stats({ rows }: { rows: readonly (readonly [string, number])[] }) {
  return (
    <dl className="grid grid-cols-2 gap-4">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="font-display text-2xl font-extrabold tabular-nums">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function InventoryReportPage() {
  const report = useQuery(inventoryReportQueryOptions());
  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title="Reporte de inventario"
        description="Situación actual del stock de prendas y materia prima."
      />
      <ReportNav />
      <ListState
        isPending={report.isPending}
        error={report.error}
        isEmpty={false}
        emptyText=""
      >
        {report.data ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Prendas</CardTitle>
              </CardHeader>
              <CardContent>
                <Stats
                  rows={[
                    ['Variantes', report.data.variants.variants],
                    ['Unidades', report.data.variants.units],
                    ['Bajo el mínimo', report.data.variants.belowMin],
                    ['Agotadas', report.data.variants.outOfStock],
                  ]}
                />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Materia prima</CardTitle>
              </CardHeader>
              <CardContent>
                <Stats
                  rows={[
                    ['Materiales', report.data.materials.materials],
                    ['Bajo el mínimo', report.data.materials.belowMin],
                    ['Agotados', report.data.materials.outOfStock],
                  ]}
                />
              </CardContent>
            </Card>
          </div>
        ) : null}
      </ListState>
    </section>
  );
}
