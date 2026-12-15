import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import type { OrderDetail } from '@/shared/api/entities';
import { applyServerErrors } from '@/shared/forms/apply-server-errors';
import { omitEmpty } from '@/shared/forms/fields';
import { centsToInput, parseCount, parseToCents } from '@/shared/forms/numbers';
import { newIdempotencyKey } from '@/shared/lib/idempotency';
import { formatCents } from '@/shared/lib/money';
import {
  BranchSelect,
  CustomerSelect,
  VariantSelect,
  useVariantOptions,
} from '@/shared/pickers/pickers';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { useReportDirty } from '@/shared/ui/form-shell';
import { Card } from '@/shared/ui/card';
import { TextAreaField } from '@/shared/ui/textarea-field';
import { TextField } from '@/shared/ui/text-field';
import { useCreateOrder, useUpdateOrder } from '../api/mutations';
import { previewTotals } from '../forms/order-totals';
import { orderFormSchema, type OrderFormValues } from '../forms/order.schema';
import { RequiredFields } from '@/shared/forms/required-fields';

interface OrderFormProps {
  /** A draft being edited; omit it to create a new order. */
  order?: OrderDetail | undefined;
  defaultCustomerId?: string | undefined;
  onDone: (orderId?: string) => void;
  onCancel: () => void;
}

export function OrderForm({
  order,
  defaultCustomerId,
  onDone,
  onCancel,
}: OrderFormProps) {
  const create = useCreateOrder();
  const update = useUpdateOrder();
  const variants = useVariantOptions();
  // One key per form attempt: a retry after a network error does not duplicate the order.
  const [idempotencyKey] = useState(() => newIdempotencyKey());
  const [error, setError] = useState<string | undefined>();
  const form = useForm<OrderFormValues>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      branchId: order?.branchId ?? '',
      customerId: order?.customerId ?? defaultCustomerId ?? '',
      discount: order ? centsToInput(order.discountCents) : '',
      notes: order?.notes ?? '',
      items: order
        ? order.items.map((item) => ({
            variantId: item.variantId,
            quantity: String(item.quantity),
          }))
        : [{ variantId: '', quantity: '1' }],
    },
  });
  const items = useFieldArray({ control: form.control, name: 'items' });
  const watched = useWatch({ control: form.control });
  const errors = form.formState.errors;
  useReportDirty(form.formState.isDirty);

  const prices = new Map(
    (variants.data?.data ?? []).map((variant) => [
      variant.id,
      variant.priceCents,
    ]),
  );
  const preview = previewTotals(
    (watched.items ?? []).map((item) => ({
      priceCents: prices.get(item?.variantId ?? '') ?? 0,
      quantity: parseCount(item?.quantity ?? '') ?? 0,
    })),
    parseToCents(watched.discount ?? '') ?? 0,
  );

  const submit = form.handleSubmit(async (values) => {
    setError(undefined);
    const discountCents =
      values.discount.trim() === '' ? 0 : (parseToCents(values.discount) ?? 0);
    const lines = values.items.map((item) => ({
      variantId: item.variantId,
      quantity: parseCount(item.quantity) ?? 1,
    }));
    try {
      if (order) {
        await update.mutateAsync({
          id: order.id,
          changes: {
            branchId: values.branchId,
            customerId: values.customerId === '' ? null : values.customerId,
            discountCents,
            notes: omitEmpty(values.notes) ?? null,
            items: lines,
          },
        });
        onDone(order.id);
      } else {
        const response = await create.mutateAsync({
          idempotencyKey,
          order: {
            branchId: values.branchId,
            ...(values.customerId !== ''
              ? { customerId: values.customerId }
              : {}),
            ...(discountCents > 0 ? { discountCents } : {}),
            ...(omitEmpty(values.notes) ? { notes: values.notes.trim() } : {}),
            items: lines,
          },
        });
        const created = (response.data as { id?: unknown } | undefined)?.id;
        onDone(typeof created === 'string' ? created : undefined);
      }
    } catch (cause) {
      if (!applyServerErrors(cause, ['branchId', 'notes'], form.setError)) {
        setError(
          describeError(cause, {
            409: 'No hay stock suficiente o el pedido ya cambió. Revisa los ítems.',
          }),
        );
      }
    }
  });

  return (
    <RequiredFields schema={orderFormSchema}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-6">
        <Card className="grid gap-4 p-6 md:grid-cols-2">
          <BranchSelect
            label="Sede"
            placeholder="Elige una sede"
            error={errors.branchId?.message}
            {...form.register('branchId')}
          />
          <CustomerSelect
            label="Cliente (opcional)"
            placeholder="Sin cliente"
            {...form.register('customerId')}
          />
          <TextField
            label="Descuento (USD)"
            inputMode="decimal"
            error={errors.discount?.message}
            {...form.register('discount')}
          />
          <TextAreaField
            label="Notas"
            error={errors.notes?.message}
            {...form.register('notes')}
          />
        </Card>
        <Card className="flex flex-col gap-4 p-6">
          <h2 className="font-display text-[17px] font-bold">Ítems</h2>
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
          <dl className="ml-auto grid w-full max-w-xs grid-cols-2 gap-1 border-t pt-4 text-sm">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="text-right tabular-nums">
              {formatCents(preview.subtotalCents)}
            </dd>
            <dt className="text-muted-foreground">Descuento</dt>
            <dd className="text-right tabular-nums">
              −{formatCents(preview.discountCents)}
            </dd>
            <dt className="font-bold">Total estimado</dt>
            <dd className="text-right font-display text-lg font-extrabold tabular-nums">
              {formatCents(preview.totalCents)}
            </dd>
          </dl>
          <p className="text-xs text-muted-foreground">
            Los valores oficiales los calcula el sistema al guardar.
          </p>
        </Card>
        {error ? <Alert tone="error">{error}</Alert> : null}
        <div className="flex justify-end gap-2">
          <Button
            type="submit"
            variant="flare"
            disabled={create.isPending || update.isPending}
          >
            {order ? 'Guardar cambios' : 'Crear pedido'}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        </div>
      </form>
    </RequiredFields>
  );
}
