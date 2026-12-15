import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import type { ProductDetail } from '@/shared/api/entities';
import { applyServerErrors } from '@/shared/forms/apply-server-errors';
import { centsToInput, parseCount, parseToCents } from '@/shared/forms/numbers';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { useReportDirty } from '@/shared/ui/form-shell';
import { TextField } from '@/shared/ui/text-field';
import { useCreateVariant, useUpdateVariant } from '../api/mutations';
import {
  variantFormSchema,
  type VariantFormValues,
} from '../forms/catalog.schema';
import { RequiredFields } from '@/shared/forms/required-fields';

type VariantData = ProductDetail['variants'][number];

interface VariantFormProps {
  productId: string;
  variant?: VariantData | undefined;
  onDone: () => void;
}

export function VariantForm({ productId, variant, onDone }: VariantFormProps) {
  const create = useCreateVariant();
  const update = useUpdateVariant();
  const [error, setError] = useState<string | undefined>();
  const form = useForm<VariantFormValues>({
    resolver: zodResolver(variantFormSchema),
    defaultValues: {
      sku: variant?.sku ?? '',
      size: variant?.size ?? '',
      color: variant?.color ?? '',
      price: variant ? centsToInput(variant.priceCents) : '',
      cost: variant?.costCents != null ? centsToInput(variant.costCents) : '',
      minStock: variant ? String(variant.minStock) : '0',
    },
  });
  const errors = form.formState.errors;
  useReportDirty(form.formState.isDirty);

  const submit = form.handleSubmit(async (values) => {
    setError(undefined);
    const priceCents = parseToCents(values.price) ?? 0;
    const costCents =
      values.cost.trim() === '' ? undefined : parseToCents(values.cost);
    const minStock = parseCount(values.minStock) ?? 0;
    try {
      if (variant) {
        await update.mutateAsync({
          id: variant.id,
          changes: {
            size: values.size,
            color: values.color,
            priceCents,
            costCents: costCents ?? null,
            minStock,
          },
        });
      } else {
        await create.mutateAsync({
          productId,
          variant: {
            sku: values.sku,
            size: values.size,
            color: values.color,
            priceCents,
            ...(costCents !== undefined ? { costCents } : {}),
            minStock,
          },
        });
      }
      onDone();
    } catch (cause) {
      if (!applyServerErrors(cause, ['sku', 'size', 'color'], form.setError)) {
        setError(
          describeError(cause, { 409: 'Ya existe una variante con ese SKU.' }),
        );
      }
    }
  });

  return (
    <RequiredFields schema={variantFormSchema}>
      <form onSubmit={submit} noValidate className="grid gap-4 md:grid-cols-2">
        <TextField
          label="SKU"
          disabled={variant !== undefined}
          error={errors.sku?.message}
          {...form.register('sku')}
        />
        <TextField
          label="Talla"
          error={errors.size?.message}
          {...form.register('size')}
        />
        <TextField
          label="Color"
          error={errors.color?.message}
          {...form.register('color')}
        />
        <TextField
          label="Precio (USD)"
          inputMode="decimal"
          error={errors.price?.message}
          {...form.register('price')}
        />
        <TextField
          label="Costo (USD, opcional)"
          inputMode="decimal"
          error={errors.cost?.message}
          {...form.register('cost')}
        />
        <TextField
          label="Stock mínimo"
          inputMode="numeric"
          error={errors.minStock?.message}
          {...form.register('minStock')}
        />
        {error ? (
          <div className="md:col-span-3">
            <Alert tone="error">{error}</Alert>
          </div>
        ) : null}
        <div className="flex gap-2 md:col-span-3">
          <Button type="button" variant="outline" onClick={onDone}>
            Cancelar
          </Button>
          <Button type="submit" disabled={create.isPending || update.isPending}>
            Guardar
          </Button>
        </div>
      </form>
    </RequiredFields>
  );
}
