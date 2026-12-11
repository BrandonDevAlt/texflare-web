import { zodResolver } from '@hookform/resolvers/zod';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Plus } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import { applyServerErrors } from '@/shared/forms/apply-server-errors';
import { omitEmpty } from '@/shared/forms/fields';
import { parseQuantity } from '@/shared/forms/numbers';
import { PageHeader } from '@/shared/layout/page-header';
import { directionLabels, movementReasonLabels } from '@/shared/lib/labels';
import { movementReasons } from '@/shared/api/entities';
import {
  BranchSelect,
  MaterialSelect,
  useBranchLabels,
  useMaterialLabels,
} from '@/shared/pickers/pickers';
import { useListSearch } from '@/shared/router/use-list-search';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { ListState } from '@/shared/ui/list-state';
import { MovementsTable } from '@/shared/ui/movements-table';
import { Pagination } from '@/shared/ui/pagination';
import { SelectField } from '@/shared/ui/select-field';
import { TextField } from '@/shared/ui/text-field';
import {
  useRecordMaterialMovement,
  useReverseMaterialMovement,
} from '../api/mutations';
import { materialMovementsQueryOptions } from '../api/queries';
import {
  movementFormSchema,
  type MovementFormValues,
} from '../forms/material.schema';
import { movementsSearchSchema } from '../search';

function MovementForm({ onDone }: { onDone: () => void }) {
  const record = useRecordMaterialMovement();
  const [error, setError] = useState<string | undefined>();
  const form = useForm<MovementFormValues>({
    resolver: zodResolver(movementFormSchema),
    defaultValues: {
      materialId: '',
      branchId: '',
      direction: 'in',
      quantity: '',
      reason: 'purchase',
      reference: '',
      note: '',
    },
  });
  const errors = form.formState.errors;

  const submit = form.handleSubmit(async (values) => {
    setError(undefined);
    try {
      await record.mutateAsync({
        materialId: values.materialId,
        branchId: values.branchId,
        direction: values.direction,
        quantity: parseQuantity(values.quantity) ?? 0,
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
    <Card className="p-6">
      <h2 className="mb-4 font-display text-[17px] font-bold">
        Registrar movimiento
      </h2>
      <form onSubmit={submit} noValidate className="grid gap-4 md:grid-cols-2">
        <MaterialSelect
          label="Material"
          placeholder="Elige un material"
          error={errors.materialId?.message}
          {...form.register('materialId')}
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
          inputMode="decimal"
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
        <div className="flex gap-2 md:col-span-2">
          <Button type="submit" disabled={record.isPending}>
            Registrar
          </Button>
          <Button type="button" variant="outline" onClick={onDone}>
            Cancelar
          </Button>
        </div>
      </form>
    </Card>
  );
}

export function MaterialMovementsPage() {
  const { search, setSearch } = useListSearch(movementsSearchSchema);
  const [recording, setRecording] = useState(false);
  const movements = useQuery({
    ...materialMovementsQueryOptions({
      page: search.page,
      pageSize: 20,
      direction: search.direction,
    }),
    placeholderData: keepPreviousData,
  });
  const reverse = useReverseMaterialMovement();
  const materialLabel = useMaterialLabels();
  const branchLabel = useBranchLabels();

  return (
    <section className="flex flex-col gap-6">
      <Link
        to="/materials"
        className="flex items-center gap-1 text-sm text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Materia prima
      </Link>
      <PageHeader
        title="Movimientos de materia prima"
        description="Los movimientos no se editan ni se borran: un error se corrige con una reversa."
        actions={
          recording ? null : (
            <Button variant="flare" onClick={() => setRecording(true)}>
              <Plus aria-hidden="true" />
              Registrar movimiento
            </Button>
          )
        }
      />
      {recording ? <MovementForm onDone={() => setRecording(false)} /> : null}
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
                itemId: row.materialId,
              }))}
              itemHeader="Material"
              itemLabel={materialLabel}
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
