import { useState } from 'react';
import { describeError } from '../api/error-message';
import { directionLabels, movementReasonLabels } from '../lib/labels';
import { formatDateTime } from '../lib/dates';
import { Alert } from './alert';
import { Badge } from './badge';
import { Button } from './button';
import { Card } from './card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './table';

export interface MovementRow {
  id: string;
  itemId: string;
  branchId: string;
  direction: 'in' | 'out';
  quantity: number;
  reason: keyof typeof movementReasonLabels;
  reference: string | null;
  note: string | null;
  reversesMovementId: string | null;
  occurredAt: string;
}

interface MovementsTableProps {
  rows: readonly MovementRow[];
  itemHeader: string;
  itemLabel: (id: string) => string;
  branchLabel: (id: string) => string;
  onReverse: (id: string) => Promise<unknown>;
}

/** Movements are never edited or deleted: a mistake is compensated with a reversal. */
export function MovementsTable({
  rows,
  itemHeader,
  itemLabel,
  branchLabel,
  onReverse,
}: MovementsTableProps) {
  const [confirming, setConfirming] = useState<string | undefined>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | undefined>();

  async function reverse(id: string) {
    setPending(true);
    setError(undefined);
    try {
      await onReverse(id);
    } catch (cause) {
      setError(
        describeError(cause, {
          409: 'Este movimiento ya fue revertido o no se puede revertir.',
        }),
      );
    } finally {
      setPending(false);
      setConfirming(undefined);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {error ? <Alert tone="error">{error}</Alert> : null}
      <Card className="overflow-hidden">
        <Table>
          <caption className="sr-only">Movimientos</caption>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Fecha</TableHead>
              <TableHead>{itemHeader}</TableHead>
              <TableHead>Sede</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead className="text-right">Cantidad</TableHead>
              <TableHead>Motivo</TableHead>
              <TableHead>Referencia</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="whitespace-nowrap">
                  {formatDateTime(row.occurredAt)}
                </TableCell>
                <TableCell className="font-semibold">
                  {itemLabel(row.itemId)}
                </TableCell>
                <TableCell>{branchLabel(row.branchId)}</TableCell>
                <TableCell>
                  <Badge
                    tone={row.direction === 'in' ? 'success' : 'warning'}
                    dot
                  >
                    {directionLabels[row.direction]}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">{row.quantity}</TableCell>
                <TableCell>
                  {movementReasonLabels[row.reason]}
                  {row.reversesMovementId ? (
                    <span className="block text-xs text-muted-foreground">
                      Reversa
                    </span>
                  ) : null}
                </TableCell>
                <TableCell>{row.reference ?? '—'}</TableCell>
                <TableCell>
                  {row.reversesMovementId ? null : confirming === row.id ? (
                    <span className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={pending}
                        onClick={() => void reverse(row.id)}
                      >
                        Sí, revertir
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setConfirming(undefined)}
                      >
                        No
                      </Button>
                    </span>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      aria-label={`Revertir movimiento de ${itemLabel(row.itemId)}`}
                      onClick={() => setConfirming(row.id)}
                    >
                      Revertir
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
