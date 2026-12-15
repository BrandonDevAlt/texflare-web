import { zodResolver } from '@hookform/resolvers/zod';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Plus } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import { movementReasons } from '@/shared/api/entities';
import { canAccess } from '@/shared/auth/can';
import { useSession } from '@/shared/auth/session-context';
import { applyServerErrors } from '@/shared/forms/apply-server-errors';
import { omitEmpty } from '@/shared/forms/fields';
import { parseCount } from '@/shared/forms/numbers';
import { PageHeader } from '@/shared/layout/page-header';
import { directionLabels, movementReasonLabels } from '@/shared/lib/labels';
import {
  BranchSelect,
  VariantSelect,
  useBranchLabels,
  useVariantLabels,
} from '@/shared/pickers/pickers';
import { useListSearch } from '@/shared/router/use-list-search';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { FormDialog, useReportDirty } from '@/shared/ui/form-shell';
import { ListState } from '@/shared/ui/list-state';
import { MovementsTable } from '@/shared/ui/movements-table';
import { Pagination } from '@/shared/ui/pagination';
import { SelectField } from '@/shared/ui/select-field';
import { TextField } from '@/shared/ui/text-field';
import {
  useRecordInventoryMovement,
  useReverseInventoryMovement,
} from '../api/mutations';
import { inventoryMovementsQueryOptions } from '../api/queries';
import {
  inventoryMovementFormSchema,
  type InventoryMovementFormValues,
} from '../forms/movement.schema';
import { movementsSearchSchema } from '../search';
import { RequiredFields } from '@/shared/forms/required-fields';

function MovementForm({ onDone }: { onDone: () => void }) {
  const record = useRecordInventoryMovement();
  const [error, setError] = useState<string | undefined>();
  const form = useForm<InventoryMovementFormValues>({
    resolver: zodResolver(inventoryMovementFormSchema),
    defaultValues: {
      variantId: '',
      branchId: '',
      direction: 'in',
      quantity: '',
      reason: 'adjustment',
      reference: '',
      note: '',
    },
  });
  const errors = form.formState.errors;
  useReportDirty(form.formState.isDirty);

  const submit = form.handleSubmit(async (values) => {
    setError(undefined);
    try {
      await record.mutateAsync({
        variantId: values.variantId,
        branchId: values.branchId,
        direction: values.direction,
        quantity: parseCount(values.quantity) ?? 0,
        reason: values.reason,
        ...(omitEmpty(values.reference)
          ? { reference: values.reference.trim() }
          : {}),
        ...(omitEmpty(values.note) ? { note: values.note.trim() } : {}),
      });
      onDone();
    } catch (cause) {
      if (
        !applyServerErrors(
          cause,
          ['quantity', 'reference', 'note'],
          form.setError,
        )
      ) {
        setError(
          describeError(cause, {
            409: 'No hay stock suficiente para esta salida.',
          }),
        );
      }
    }
  });

  return (
    <RequiredFields schema={inventoryMovementFormSchema}>
      <form onSubmit={submit} noValidate className="grid gap-4 md:grid-cols-2">
        <VariantSelect
          label="Variante"
          placeholder="Elige una variante"
          error={errors.variantId?.message}
          {...form.register('variantId')}
        />
        <BranchSelect
          label="Sede"
          placeholder="Elige una sede"
          error={errors.branchId?.message}
          {...form.register('branchId')}
        />
        <SelectField
          label="Tipo"
          options={(['in', 'out'] as const).map((value) => ({
            value,
            label: directionLabels[value],
          }))}
          {...form.register('direction')}
        />
        <TextField
          label="Cantidad"
          inputMode="numeric"
          error={errors.quantity?.message}
          {...form.register('quantity')}
        />
        <SelectField
          label="Motivo"
          options={movementReasons.map((value) => ({
            value,
            label: movementReasonLabels[value],
          }))}
          {...form.register('reason')}
        />
        <TextField
          label="Referencia (opcional)"
          error={errors.reference?.message}
          {...form.register('reference')}
        />
        <div className="md:col-span-2">
          <TextField
            label="Nota (opcional)"
            error={errors.note?.message}
            {...form.register('note')}
          />
        </div>
        {error ? (
          <div className="md:col-span-2">
            <Alert tone="error">{error}</Alert>
          </div>
        ) : null}
        <div className="flex justify-end gap-2 md:col-span-2">
          <Button type="button" variant="outline" onClick={onDone}>
            Cancelar
          </Button>
          <Button type="submit" disabled={record.isPending}>
            Registrar
          </Button>
        </div>
      </form>
    </RequiredFields>
  );
}

export function InventoryMovementsPage() {
  const { user } = useSession();
  const canManage = canAccess(user, ['admin', 'production']);
  const { search, setSearch } = useListSearch(movementsSearchSchema);
  const [recording, setRecording] = useState(false);
  const movements = useQuery({
    ...inventoryMovementsQueryOptions({
      page: search.page,
      pageSize: 20,
      direction: search.direction,
    }),
    placeholderData: keepPreviousData,
  });
  const reverse = useReverseInventoryMovement();
  const variantLabel = useVariantLabels();
  const branchLabel = useBranchLabels();

  return (
    <section className="flex flex-col gap-6">
      <Link
        to="/inventory"
        search={{ page: 1, q: '', branchId: '' } as never}
        className="flex items-center gap-1 text-sm text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Inventario
      </Link>
      <PageHeader
        title="Movimientos de inventario"
        description="Las ventas, devoluciones por cambio y la producción las crea el sistema. Los ajustes manuales los hacen administración y producción."
        actions={
          canManage ? (
            <Button variant="flare" onClick={() => setRecording(true)}>
              <Plus aria-hidden="true" />
              Registrar movimiento
            </Button>
          ) : null
        }
      />
      <FormDialog
        open={recording}
        onClose={() => setRecording(false)}
        title="Registrar movimiento manual"
      >
        <MovementForm onDone={() => setRecording(false)} />
      </FormDialog>
      <div className="max-w-xs">
        <SelectField
          label="Filtrar por tipo"
          placeholder="Todos"
          value={search.direction ?? ''}
          onChange={(event) =>
            setSearch({
              direction:
                event.target.value === ''
                  ? undefined
                  : (event.target.value as 'in' | 'out'),
            })
          }
          options={(['in', 'out'] as const).map((value) => ({
            value,
            label: directionLabels[value],
          }))}
        />
      </div>
      <ListState
        isPending={movements.isPending}
        error={movements.error}
        isEmpty={movements.data?.data.length === 0}
        emptyText="Todavía no hay movimientos."
      >
        {movements.data ? (
          <>
            <MovementsTable
              rows={movements.data.data.map((row) => ({
                ...row,
                itemId: row.variantId,
              }))}
              itemHeader="Variante"
              itemLabel={variantLabel}
              branchLabel={branchLabel}
              onReverse={(id) => reverse.mutateAsync(id)}
            />
            <Pagination
              meta={movements.data.meta}
              onPageChange={(page) => setSearch({ page })}
            />
          </>
        ) : null}
      </ListState>
    </section>
  );
}
