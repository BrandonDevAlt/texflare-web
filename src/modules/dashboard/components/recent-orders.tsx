import { Link } from '@tanstack/react-router';
import type { OrderSummary } from '@/shared/api/entities';
import { orderNumberLabel, orderStatusLabels } from '@/shared/lib/labels';
import { formatCents } from '@/shared/lib/money';
import { formatShortDate } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { Card, CardHeader, CardTitle } from '@/shared/ui/card';
import { orderStatusTone, StatusBadge } from '@/shared/ui/status-badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';

export function RecentOrders({ orders }: { orders: readonly OrderSummary[] }) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle>Pedidos recientes</CardTitle>
        <Button variant="link" size="sm" asChild>
          <Link to="/orders" search={{ page: 1 } as never}>
            Ver todos
          </Link>
        </Button>
      </CardHeader>
      {orders.length === 0 ? (
        <p className="px-6 pb-6 text-sm text-muted-foreground">
          Todavía no hay pedidos.
        </p>
      ) : (
        <Table>
          <caption className="sr-only">Pedidos recientes</caption>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Pedido</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead>Creado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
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
                <TableCell>{order.customerName ?? 'Sin cliente'}</TableCell>
                <TableCell>
                  <StatusBadge
                    label={orderStatusLabels[order.status]}
                    tone={orderStatusTone[order.status]}
                  />
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatCents(order.totalCents)}
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  {formatShortDate(new Date(order.createdAt))}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Card>
  );
}
