import { useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';
import { expenseCategoryLabels } from '@/shared/lib/labels';
import { formatCents } from '@/shared/lib/money';
import { PageHeader } from '@/shared/layout/page-header';
import { Alert } from '@/shared/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { ListState } from '@/shared/ui/list-state';
import { profitReportQueryOptions } from '../api/queries';
import { RangeFilter } from '../components/range-filter';
import { ReportNav } from '../components/report-nav';
import { reportSearchSchema } from '../search';

export function ProfitReportPage() {
  const search = reportSearchSchema().parse(useSearch({ strict: false }));
  const report = useQuery(profitReportQueryOptions(search));

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title="Reporte de ganancia"
        description="Ingresos menos gastos y costo de materia prima."
      />
      <ReportNav />
      <Alert tone="info">
        Es una estimación: el costo de materia prima se calcula con el costo
        registrado de cada material.
      </Alert>
      <RangeFilter search={search} />
      <ListState
        isPending={report.isPending}
        error={report.error}
        isEmpty={false}
        emptyText=""
      >
        {report.data ? (
          <>
            <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                ['Ingresos', formatCents(report.data.incomeCents)],
                ['Gastos', formatCents(report.data.expensesCents)],
                ['Materia prima', formatCents(report.data.materialCostCents)],
                ['Ganancia estimada', formatCents(report.data.profitCents)],
              ].map(([label, value]) => (
                <Card key={label} className="px-5 py-4">
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="font-display text-2xl font-extrabold tabular-nums">
                    {value}
                  </dd>
                </Card>
              ))}
            </dl>
            <Card>
              <CardHeader>
                <CardTitle>Gastos por categoría</CardTitle>
              </CardHeader>
              <CardContent>
                {report.data.expensesByCategory.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No hay gastos en este período.
                  </p>
                ) : (
                  <ul className="flex flex-col gap-2 text-sm">
                    {report.data.expensesByCategory.map((row) => (
                      <li key={row.category} className="flex justify-between">
                        <span>
                          {expenseCategoryLabels[
                            row.category as keyof typeof expenseCategoryLabels
                          ] ?? row.category}
                        </span>
                        <span className="font-semibold tabular-nums">
                          {formatCents(row.amountCents)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </>
        ) : null}
      </ListState>
    </section>
  );
}
