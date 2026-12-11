import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { describeError } from '@/shared/api/error-message';
import { materialUnitLabels } from '@/shared/lib/labels';
import { formatCents } from '@/shared/lib/money';
import { PageHeader } from '@/shared/layout/page-header';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { ListState } from '@/shared/ui/list-state';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';
import { useRemoveMaterial } from '../api/mutations';
import { materialQueryOptions } from '../api/queries';
import { MaterialForm } from '../components/material-form';

export function MaterialDetailPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const navigate = useNavigate();
  const material = useQuery(materialQueryOptions(id));
  const remove = useRemoveMaterial();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | undefined>();

  async function confirmRemove() {
    setError(undefined);
    try {
      await remove.mutateAsync(id);
      await navigate({ to: '/materials', search: { page: 1, q: '' } as never });
    } catch (cause) {
      setConfirming(false);
      setError(describeError(cause));
    }
  }

  return (
    <section className="flex flex-col gap-6">
      <Link
        to="/materials"
        className="flex items-center gap-1 text-sm text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Materia prima
      </Link>
      <ListState
        isPending={material.isPending}
        error={material.error}
        isEmpty={false}
        emptyText=""
      >
        {material.data ? (
          <>
            <PageHeader
              title={material.data.name}
              description={`Código ${material.data.code} · ${materialUnitLabels[material.data.unit]} · ${formatCents(material.data.unitCostCents)} por unidad`}
              actions={
                confirming ? (
                  <span className="flex items-center gap-2 text-sm">
                    ¿Eliminar este material?
                    <Button
                      variant="destructive"
                      disabled={remove.isPending}
                      onClick={() => void confirmRemove()}
                    >
                      Sí, eliminar
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setConfirming(false)}
                    >
                      No
                    </Button>
                  </span>
                ) : (
                  <>
                    <Button variant="outline" onClick={() => setEditing(true)}>
                      Editar
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setConfirming(true)}
                    >
                      Eliminar
                    </Button>
                  </>
                )
              }
            />
            {error ? <Alert tone="error">{error}</Alert> : null}
            {editing ? (
              <MaterialForm
                material={material.data}
                onDone={() => setEditing(false)}
              />
            ) : null}
            <Card>
              <CardHeader>
                <CardTitle>Stock por sede</CardTitle>
              </CardHeader>
              <CardContent className="px-0 pb-0">
                <Table className="min-w-[320px]">
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>Sede</TableHead>
                      <TableHead className="text-right">Cantidad</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {material.data.stock.map((row) => (
                      <TableRow key={row.branchId}>
                        <TableCell>{row.branchName}</TableCell>
                        <TableCell className="text-right">
                          {row.quantity}
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableHead
                        scope="row"
                        className="h-auto px-4 py-3 text-sm tracking-normal text-foreground normal-case"
                      >
                        Total (mínimo {material.data.minStock})
                      </TableHead>
                      <TableCell className="text-right font-bold">
                        {material.data.totalStock}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </>
        ) : null}
      </ListState>
    </section>
  );
}
