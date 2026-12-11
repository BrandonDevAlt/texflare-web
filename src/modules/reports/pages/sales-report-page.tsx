import { useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { formatCents } from '@/shared/lib/money';
import { PageHeader } from '@/shared/layout/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/shared/ui/chart';
import { ListState } from '@/shared/ui/list-state';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';
import { salesReportQueryOptions } from '../api/queries';
import { RangeFilter } from '../components/range-filter';
import { ReportNav } from '../components/report-nav';
import { reportSearchSchema } from '../search';

export function SalesReportPage() {
  const search = reportSearchSchema().parse(useSearch({ strict: false }));
  const report = useQuery(salesReportQueryOptions(search));

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title="Reporte de ventas"
        description="Pedidos confirmados y entregados en el período."
      />
      <ReportNav />
      <RangeFilter search={search} withGroup />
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
                ['Pedidos', String(report.data.orders)],
                ['Ventas', formatCents(report.data.totalCents)],
                ['Descuentos', formatCents(report.data.discountCents)],
                ['Cobrado', formatCents(report.data.collectedCents)],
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
                <CardTitle>
                  Ventas por {search.groupBy === 'month' ? 'mes' : 'día'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {report.data.series.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No hay ventas en este período.
                  </p>
                ) : (
                  <ChartContainer
                    config={{
                      totalCents: { label: 'Ventas', color: 'var(--chart-1)' },
                    }}
                    className="h-64 w-full"
                  >
                    <BarChart data={report.data.series}>
                      <CartesianGrid vertical={false} />
                      <XAxis
                        dataKey="period"
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis hide />
                      <ChartTooltip
                        content={
                          <ChartTooltipContent
                            formatter={(value) => formatCents(Number(value))}
                          />
                        }
                      />
                      <Bar
                        dataKey="totalCents"
                        fill="var(--color-totalCents)"
                        radius={[5, 5, 0, 0]}
                      />
                    </BarChart>
                  </ChartContainer>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Productos más vendidos</CardTitle>
              </CardHeader>
              <div className="py-5">
                <Table>
                  <caption className="sr-only">Productos más vendidos</caption>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>Producto</TableHead>
                      <TableHead className="text-right">Unidades</TableHead>
                      <TableHead className="text-right">Ventas</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.data.topProducts.map((product) => (
                      <TableRow key={product.description}>
                        <TableCell className="font-semibold">
                          {product.description}
                        </TableCell>
                        <TableCell className="text-right">
                          {product.units}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCents(product.totalCents)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </>
        ) : null}
      </ListState>
    </section>
  );
}
