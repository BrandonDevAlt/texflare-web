import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import type { ProductionDetail } from '@/shared/api/entities';
import { applyServerErrors } from '@/shared/forms/apply-server-errors';
import { omitEmpty } from '@/shared/forms/fields';
import { parseCount } from '@/shared/forms/numbers';
import { BranchSelect, VariantSelect } from '@/shared/pickers/pickers';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { useReportDirty } from '@/shared/ui/form-shell';
import { Card } from '@/shared/ui/card';
import { TextAreaField } from '@/shared/ui/textarea-field';
import { TextField } from '@/shared/ui/text-field';
import { useCreateProduction, useUpdateProduction } from '../api/mutations';
import {
  productionFormSchema,
  type ProductionFormValues,
} from '../forms/production.schema';
import { RequiredFields } from '@/shared/forms/required-fields';

interface ProductionFormProps {
  order?: ProductionDetail | undefined;
  onDone: (id?: string) => void;
  onCancel: () => void;
}

export function ProductionForm({
  order,
  onDone,
  onCancel,
}: ProductionFormProps) {
  const create = useCreateProduction();
  const update = useUpdateProduction();
  const [error, setError] = useState<string | undefined>();
  const form = useForm<ProductionFormValues>({
    resolver: zodResolver(productionFormSchema),
    defaultValues: {
      branchId: order?.branchId ?? '',
      notes: order?.notes ?? '',
      items: order
        ? order.items.map((item) => ({
            variantId: item.variantId,
            quantity: String(item.quantityPlanned),
          }))
        : [{ variantId: '', quantity: '1' }],
    },
  });
  const items = useFieldArray({ control: form.control, name: 'items' });
  const errors = form.formState.errors;
  useReportDirty(form.formState.isDirty);

  const submit = form.handleSubmit(async (values) => {
    setError(undefined);
    const lines = values.items.map((item) => ({
      variantId: item.variantId,
      quantity: parseCount(item.quantity) ?? 1,
    }));
    try {
      if (order) {
        await update.mutateAsync({
          id: order.id,
          changes: { notes: omitEmpty(values.notes) ?? null, items: lines },
        });
        onDone(order.id);
      } else {
        const response = await create.mutateAsync({
          branchId: values.branchId,
          ...(omitEmpty(values.notes) ? { notes: values.notes.trim() } : {}),
          items: lines,
        });
        const created = (response.data as { id?: unknown } | undefined)?.id;
        onDone(typeof created === 'string' ? created : undefined);
      }
    } catch (cause) {
      if (!applyServerErrors(cause, ['branchId', 'notes'], form.setError)) {
        setError(describeError(cause));
      }
    }
  });

  return (
    <RequiredFields schema={productionFormSchema}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-6">
        <Card className="grid gap-4 p-6 md:grid-cols-2">
          <BranchSelect
            label="Sede"
            placeholder="Elige una sede"
            disabled={order !== undefined}
            error={errors.branchId?.message}
            {...form.register('branchId')}
          />
          <TextAreaField
            label="Notas"
            error={errors.notes?.message}
            {...form.register('notes')}
          />
        </Card>
        <Card className="flex flex-col gap-4 p-6">
          <h2 className="font-display text-[17px] font-bold">
            Prendas a producir
          </h2>
          {errors.items?.message ? (
            <p role="alert" className="text-sm text-danger-soft-fg">
              {errors.items.message}
            </p>
          ) : null}
          <ul className="flex flex-col gap-4">
            {items.fields.map((field, index) => (
              <li
                key={field.id}
                className="grid items-end gap-3 md:grid-cols-[1fr_8rem_auto]"
              >
                <VariantSelect
                  label={`Variante ${index + 1}`}
                  placeholder="Elige una variante"
                  error={errors.items?.[index]?.variantId?.message}
                  {...form.register(`items.${index}.variantId`)}
                />
                <TextField
                  label={`Cantidad ${index + 1}`}
                  inputMode="numeric"
                  error={errors.items?.[index]?.quantity?.message}
                  {...form.register(`items.${index}.quantity`)}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label={`Quitar ítem ${index + 1}`}
                  disabled={items.fields.length === 1}
                  onClick={() => items.remove(index)}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
          <div>
            <Button
              type="button"
              variant="outline"
              onClick={() => items.append({ variantId: '', quantity: '1' })}
            >
              <Plus aria-hidden="true" />
              Agregar ítem
            </Button>
          </div>
        </Card>
        {error ? <Alert tone="error">{error}</Alert> : null}
        <div className="flex justify-end gap-2">
          <Button
            type="submit"
            variant="flare"
            disabled={create.isPending || update.isPending}
          >
            {order ? 'Guardar cambios' : 'Crear orden'}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        </div>
      </form>
    </RequiredFields>
  );
}
