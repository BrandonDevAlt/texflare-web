import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import type { Material } from '@/shared/api/entities';
import { materialUnits } from '@/shared/api/entities';
import { applyServerErrors } from '@/shared/forms/apply-server-errors';
import {
  centsToInput,
  parseQuantity,
  parseToCents,
} from '@/shared/forms/numbers';
import { materialUnitLabels } from '@/shared/lib/labels';
import { SupplierSelect } from '@/shared/pickers/pickers';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { useReportDirty, useReportPending } from '@/shared/ui/form-status';
import { SelectField } from '@/shared/ui/select-field';
import { TextField } from '@/shared/ui/text-field';
import { useCreateMaterial, useUpdateMaterial } from '../api/mutations';
import {
  materialFormSchema,
  type MaterialFormValues,
} from '../forms/material.schema';
import { RequiredFields } from '@/shared/forms/required-fields';

interface MaterialFormProps {
  material?: Material | undefined;
  onDone: (savedId?: string) => void;
  formId?: string;
  hideActions?: boolean;
  /** Pre-selects a supplier when creating from a supplier page. */
  defaultSupplierId?: string | undefined;
}

export function MaterialForm({
  material,
  onDone,
  formId,
  hideActions = false,
  defaultSupplierId,
}: MaterialFormProps) {
  const create = useCreateMaterial();
  const update = useUpdateMaterial();
  const [error, setError] = useState<string | undefined>();
  const form = useForm<MaterialFormValues>({
    resolver: zodResolver(materialFormSchema),
    defaultValues: {
      code: material?.code ?? '',
      name: material?.name ?? '',
      unit: material?.unit ?? 'unit',
      unitCost: material ? centsToInput(material.unitCostCents) : '',
      minStock: material ? String(material.minStock) : '',
      supplierId: material?.supplierId ?? defaultSupplierId ?? '',
    },
  });
  const errors = form.formState.errors;
  useReportDirty(form.formState.isDirty);
  useReportPending(create.isPending || update.isPending);

  const submit = form.handleSubmit(async (values) => {
    setError(undefined);
    const unitCostCents =
      values.unitCost.trim() === '' ? undefined : parseToCents(values.unitCost);
    const minStock =
      values.minStock.trim() === ''
        ? undefined
        : parseQuantity(values.minStock);
    try {
      let savedId: string | undefined;
      if (material) {
        await update.mutateAsync({
          id: material.id,
          changes: {
            name: values.name,
            unit: values.unit,
            ...(unitCostCents !== undefined ? { unitCostCents } : {}),
            ...(minStock !== undefined ? { minStock } : {}),
            supplierId: values.supplierId === '' ? null : values.supplierId,
          },
        });
        form.reset(values);
      } else {
        const response = await create.mutateAsync({
          code: values.code,
          name: values.name,
          unit: values.unit,
          ...(unitCostCents !== undefined ? { unitCostCents } : {}),
          ...(minStock !== undefined ? { minStock } : {}),
          ...(values.supplierId !== ''
            ? { supplierId: values.supplierId }
            : {}),
        });
        const created = (response.data as { id?: unknown } | undefined)?.id;
        savedId = typeof created === 'string' ? created : undefined;
      }
      onDone(savedId);
    } catch (cause) {
      if (!applyServerErrors(cause, ['code', 'name'], form.setError)) {
        setError(
          describeError(cause, {
            409: 'Ya existe un material con ese código.',
          }),
        );
      }
    }
  });

  return (
    <RequiredFields schema={materialFormSchema}>
      <form
        id={formId}
        onSubmit={submit}
        noValidate
        className="grid gap-4 md:grid-cols-2"
      >
        <TextField
          label="Código"
          disabled={material !== undefined}
          error={errors.code?.message}
          {...form.register('code')}
        />
        <TextField
          label="Nombre"
          error={errors.name?.message}
          {...form.register('name')}
        />
        <SelectField
          label="Unidad"
          options={materialUnits.map((unit) => ({
            value: unit,
            label: materialUnitLabels[unit],
          }))}
          error={errors.unit?.message}
          {...form.register('unit')}
        />
        <TextField
          label="Costo por unidad (USD)"
          inputMode="decimal"
          error={errors.unitCost?.message}
          {...form.register('unitCost')}
        />
        <TextField
          label="Stock mínimo"
          inputMode="decimal"
          error={errors.minStock?.message}
          {...form.register('minStock')}
        />
        <SupplierSelect
          label="Proveedor"
          placeholder="Sin proveedor"
          {...form.register('supplierId')}
        />
        {error ? (
          <div className="md:col-span-2">
            <Alert tone="error">{error}</Alert>
          </div>
        ) : null}
        {hideActions ? null : (
          <div className="flex justify-end gap-2 md:col-span-2">
            <Button type="button" variant="outline" onClick={() => onDone()}>
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={create.isPending || update.isPending}
            >
              Guardar
            </Button>
          </div>
        )}
      </form>
    </RequiredFields>
  );
}
