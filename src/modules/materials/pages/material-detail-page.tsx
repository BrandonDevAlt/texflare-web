import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from '@tanstack/react-router';
import { ArrowLeftRight, Layers, Truck } from 'lucide-react';
import { useState } from 'react';
import { canAccess } from '@/shared/auth/can';
import { useSession } from '@/shared/auth/session-context';
import { DeleteAction, RecordError } from '@/shared/layout/delete-action';
import {
  RecordFormActions,
  RecordTabs,
  RecordView,
  SmartButton,
  useRecordEditor,
} from '@/shared/layout/record-view';
import { materialUnitLabels } from '@/shared/lib/labels';
import { formatCents } from '@/shared/lib/money';
import { useBranchLabels, useMaterialLabels } from '@/shared/pickers/pickers';
import { Button } from '@/shared/ui/button';
import { FormStatusProvider } from '@/shared/ui/form-status';
import { ListState } from '@/shared/ui/list-state';
import { MovementsTable } from '@/shared/ui/movements-table';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';
import {
  useRemoveMaterial,
  useReverseMaterialMovement,
} from '../api/mutations';
import {
  materialMovementsQueryOptions,
  materialQueryOptions,
} from '../api/queries';
import { MaterialForm } from '../components/material-form';

const FORM_ID = 'material-form';
const LIST = { to: '/materials', search: { page: 1, q: '' } };

export function MaterialDetailPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const { user } = useSession();
  const canManage = canAccess(user, ['admin', 'production']);
  const navigate = useNavigate();
  const material = useQuery(materialQueryOptions(id));
  const movements = useQuery(
    materialMovementsQueryOptions({ page: 1, pageSize: 20, materialId: id }),
  );
  const reverse = useReverseMaterialMovement();
  const materialLabel = useMaterialLabels();
  const branchLabel = useBranchLabels();
  const remove = useRemoveMaterial();
  const editor = useRecordEditor();
  const [tab, setTab] = useState('stock');
  const [error, setError] = useState<string | undefined>();

  return (
    <ListState
      isPending={material.isPending}
      error={material.error}
      isEmpty={false}
      emptyText=""
    >
      {material.data ? (
        <RecordView
          breadcrumb={[
            { label: 'Materia prima', ...LIST },
            { label: material.data.name },
          ]}
          title={material.data.name}
          subtitle={`Código ${material.data.code} · ${materialUnitLabels[material.data.unit]} · ${formatCents(material.data.unitCostCents)} por unidad`}
          controls={
            canManage ? (
              <>
                <RecordFormActions
                  formId={FORM_ID}
                  dirty={editor.dirty}
                  pending={editor.pending}
                  onDiscard={editor.discard}
                />
                <Button variant="outline" asChild>
                  <Link
                    to="/material-movements"
                    search={{ page: 1, new: '1' } as never}
                  >
                    <ArrowLeftRight aria-hidden="true" />
                    Registrar movimiento
                  </Link>
                </Button>
                <DeleteAction
                  title={`¿Eliminar ${material.data.name}?`}
                  description="Su historial de movimientos se conserva."
                  pending={remove.isPending}
                  onError={setError}
                  onDelete={async () => {
                    await remove.mutateAsync(id);
                    editor.allowLeave();
                    await navigate({ ...LIST, search: LIST.search as never });
                  }}
                />
              </>
            ) : null
          }
          smartButtons={
            <>
              <SmartButton
                icon={Layers}
                count={material.data.totalStock}
                label="En stock"
                onClick={() => setTab('stock')}
              />
              <SmartButton
                icon={ArrowLeftRight}
                count={movements.data?.meta.total ?? '—'}
                label="Movimientos"
                onClick={() => setTab('movements')}
              />
              {material.data.supplierId ? (
                <SmartButton
                  icon={Truck}
                  count="1"
                  label="Proveedor"
                  to="/suppliers/$id"
                  params={{ id: material.data.supplierId }}
                />
              ) : null}
            </>
          }
        >
          {editor.guard}
          <RecordError message={error} />
          <FormStatusProvider {...editor.status}>
            <MaterialForm
              key={`${material.data.id}-${editor.resetKey}`}
              material={material.data}
              formId={FORM_ID}
              hideActions
              onDone={() => undefined}
            />
          </FormStatusProvider>
          <RecordTabs
            value={tab}
            onValueChange={setTab}
            tabs={[
              {
                id: 'stock',
                label: 'Stock por sede',
                count: material.data.stock.length,
                content: (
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
                          <TableCell className="text-right tabular-nums">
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
                        <TableCell className="text-right font-bold tabular-nums">
                          {material.data.totalStock}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                ),
              },
              {
                id: 'movements',
                label: 'Movimientos',
                count: movements.data?.meta.total ?? 0,
                content: (
                  <ListState
                    isPending={movements.isPending}
                    error={movements.error}
                    isEmpty={movements.data?.data.length === 0}
                    emptyText="Este material todavía no tiene movimientos."
                  >
                    {movements.data ? (
                      <MovementsTable
                        rows={movements.data.data.map((row) => ({
                          ...row,
                          itemId: row.materialId,
                        }))}
                        itemHeader="Material"
                        itemLabel={materialLabel}
                        branchLabel={branchLabel}
                        onReverse={(movementId) =>
                          reverse.mutateAsync(movementId)
                        }
                      />
                    ) : null}
                  </ListState>
                ),
              },
            ]}
          />
        </RecordView>
      ) : null}
    </ListState>
  );
}
