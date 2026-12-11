import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import type { SalesReport } from '@/shared/api/entities';
import { formatCents } from '@/shared/lib/money';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/shared/ui/chart';

export function SalesTrend({ report }: { report: SalesReport }) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle>Ventas de los últimos 30 días</CardTitle>
        <CardDescription>
          {report.orders} pedidos · {formatCents(report.totalCents)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {report.series.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No hay ventas en el período.
          </p>
        ) : (
          <>
            <ChartContainer
              config={{
                totalCents: { label: 'Ventas', color: 'var(--chart-1)' },
              }}
              className="h-56 w-full"
              role="img"
              aria-label={`Ventas diarias: ${report.orders} pedidos por ${formatCents(report.totalCents)}`}
            >
              <BarChart data={report.series}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="period" tickLine={false} axisLine={false} />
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
          </>
        )}
      </CardContent>
    </Card>
  );
}
