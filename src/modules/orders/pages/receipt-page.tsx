import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from '@tanstack/react-router';
import { ArrowLeft, Printer } from 'lucide-react';
import { formatDateTime } from '@/shared/lib/dates';
import { paymentMethodLabels, paymentStatusLabels } from '@/shared/lib/labels';
import { formatCents } from '@/shared/lib/money';
import { Button } from '@/shared/ui/button';
import { ListState } from '@/shared/ui/list-state';
import { receiptQueryOptions } from '../api/queries';

/** Internal receipt, printed with the browser (`@media print` hides the app shell). */
export function ReceiptPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const receipt = useQuery(receiptQueryOptions(id));

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <div className="flex items-center justify-between print:hidden">
        <Link
          to="/orders/$id"
          params={{ id }}
          className="flex items-center gap-1 text-sm text-primary hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Volver al pedido
        </Link>
        <Button onClick={() => window.print()}>
          <Printer aria-hidden="true" />
          Imprimir
        </Button>
      </div>
      <ListState
        isPending={receipt.isPending}
        error={receipt.error}
        isEmpty={false}
        emptyText=""
      >
        {receipt.data ? (
          <article className="rounded-lg border bg-card p-8 print:rounded-none print:border-0 print:p-0">
            <header className="flex flex-wrap items-start justify-between gap-2 border-b pb-4">
              <div>
                <h1 className="font-display text-2xl font-extrabold">
                  {receipt.data.business}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {receipt.data.branch}
                </p>
              </div>
              <div className="text-right text-sm">
                <p className="font-bold">{receipt.data.receiptNumber}</p>
                <p className="text-muted-foreground">
                  {formatDateTime(receipt.data.issuedAt)}
                </p>
              </div>
            </header>
            <p className="py-4 text-sm">
              <span className="text-muted-foreground">Cliente: </span>
              {receipt.data.customer ?? 'Sin cliente'}
            </p>
            <table className="w-full text-sm">
              <caption className="sr-only">Detalle del comprobante</caption>
              <thead>
                <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                  <th scope="col" className="py-2">
                    Descripción
                  </th>
                  <th scope="col" className="py-2 text-right">
                    Cant.
                  </th>
                  <th scope="col" className="py-2 text-right">
                    Precio
                  </th>
                  <th scope="col" className="py-2 text-right">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {receipt.data.items.map((item, index) => (
                  <tr key={`${item.description}-${index}`} className="border-b">
                    <td className="py-2">{item.description}</td>
                    <td className="py-2 text-right tabular-nums">
                      {item.quantity}
                    </td>
                    <td className="py-2 text-right tabular-nums">
                      {formatCents(item.unitPriceCents)}
                    </td>
                    <td className="py-2 text-right tabular-nums">
                      {formatCents(item.lineTotalCents)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="ml-auto mt-4 grid w-full max-w-xs grid-cols-2 gap-1 text-sm">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="text-right tabular-nums">
                {formatCents(receipt.data.subtotalCents)}
              </dd>
              <dt className="text-muted-foreground">Descuento</dt>
              <dd className="text-right tabular-nums">
                −{formatCents(receipt.data.discountCents)}
              </dd>
              <dt className="font-bold">Total ({receipt.data.currency})</dt>
              <dd className="text-right font-bold tabular-nums">
                {formatCents(receipt.data.totalCents)}
              </dd>
              <dt className="text-muted-foreground">Pagado</dt>
              <dd className="text-right tabular-nums">
                {formatCents(receipt.data.paidCents)}
              </dd>
              <dt className="font-bold">Saldo</dt>
              <dd className="text-right font-bold tabular-nums">
                {formatCents(receipt.data.balanceCents)}
              </dd>
            </dl>
            <p className="mt-2 text-right text-xs text-muted-foreground">
              {paymentStatusLabels[receipt.data.paymentStatus]}
            </p>
            {receipt.data.payments.length > 0 ? (
              <ul className="mt-4 text-xs text-muted-foreground">
                {receipt.data.payments.map((payment) => (
                  <li key={payment.id}>
                    {formatDateTime(payment.paidAt)} ·{' '}
                    {paymentMethodLabels[payment.method]} ·{' '}
                    {formatCents(payment.amountCents)}
                  </li>
                ))}
              </ul>
            ) : null}
            <footer className="mt-8 border-t pt-4 text-center text-xs text-muted-foreground">
              {receipt.data.legend}
            </footer>
          </article>
        ) : null}
      </ListState>
    </section>
  );
}
