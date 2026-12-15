import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import { paymentMethods, type OrderDetail } from '@/shared/api/entities';
import { applyServerErrors } from '@/shared/forms/apply-server-errors';
import { omitEmpty } from '@/shared/forms/fields';
import { centsToInput, parseCount, parseToCents } from '@/shared/forms/numbers';
import { paymentMethodLabels } from '@/shared/lib/labels';
import { VariantSelect } from '@/shared/pickers/pickers';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { SelectField } from '@/shared/ui/select-field';
import { TextField } from '@/shared/ui/text-field';
import { useExchangeOrder, usePayOrder } from '../api/mutations';
import {
  exchangeFormSchema,
  paymentFormSchema,
  type ExchangeFormValues,
  type PaymentFormValues,
} from '../forms/order.schema';
import { RequiredFields } from '@/shared/forms/required-fields';

export function PaymentForm({
  order,
  onDone,
}: {
  order: OrderDetail;
  onDone: () => void;
}) {
  const pay = usePayOrder();
  const [error, setError] = useState<string | undefined>();
  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      amount: centsToInput(order.balanceCents),
      method: 'cash',
      reference: '',
    },
  });
  const errors = form.formState.errors;

  const submit = form.handleSubmit(async (values) => {
    setError(undefined);
    const amountCents = parseToCents(values.amount);
    if (amountCents === undefined || amountCents <= 0) {
      form.setError('amount', { message: 'Importe inválido (ej. 25.50)' });
      return;
    }
    if (amountCents > order.balanceCents) {
      form.setError('amount', {
        message: 'El pago no puede superar el saldo del pedido.',
      });
      return;
    }
    try {
      await pay.mutateAsync({
        id: order.id,
        payment: {
          amountCents,
          method: values.method,
          ...(omitEmpty(values.reference)
            ? { reference: values.reference.trim() }
            : {}),
        },
      });
      onDone();
    } catch (cause) {
      if (!applyServerErrors(cause, ['amount', 'reference'], form.setError)) {
        setError(describeError(cause));
      }
    }
  });

  return (
    <Card className="p-6">
      <h2 className="mb-4 font-display text-[17px] font-bold">
        Registrar pago
      </h2>
      <RequiredFields schema={paymentFormSchema}>
        <form
          onSubmit={submit}
          noValidate
          className="grid gap-4 md:grid-cols-3"
        >
          <TextField
            label="Importe (USD)"
            inputMode="decimal"
            error={errors.amount?.message}
            {...form.register('amount')}
          />
          <SelectField
            label="Método"
            options={paymentMethods.map((value) => ({
              value,
              label: paymentMethodLabels[value],
            }))}
            {...form.register('method')}
          />
          <TextField
            label="Referencia (opcional)"
            error={errors.reference?.message}
            {...form.register('reference')}
          />
          {error ? (
            <div className="md:col-span-3">
              <Alert tone="error">{error}</Alert>
            </div>
          ) : null}
          <div className="flex gap-2 md:col-span-3">
            <Button type="submit" disabled={pay.isPending}>
              Registrar pago
            </Button>
            <Button type="button" variant="outline" onClick={onDone}>
              Cancelar
            </Button>
          </div>
        </form>
      </RequiredFields>
    </Card>
  );
}

export function ExchangeForm({
  order,
  onDone,
}: {
  order: OrderDetail;
  onDone: () => void;
}) {
  const exchange = useExchangeOrder();
  const [error, setError] = useState<string | undefined>();
  const form = useForm<ExchangeFormValues>({
    resolver: zodResolver(exchangeFormSchema),
    defaultValues: {
      orderItemId: '',
      newVariantId: '',
      quantity: '1',
      note: '',
    },
  });
  const errors = form.formState.errors;

  const submit = form.handleSubmit(async (values) => {
    setError(undefined);
    try {
      await exchange.mutateAsync({
        id: order.id,
        exchange: {
          orderItemId: values.orderItemId,
          newVariantId: values.newVariantId,
          quantity: parseCount(values.quantity) ?? 1,
          ...(omitEmpty(values.note) ? { note: values.note.trim() } : {}),
        },
      });
      onDone();
    } catch (cause) {
      if (!applyServerErrors(cause, ['quantity', 'note'], form.setError)) {
        setError(
          describeError(cause, {
            409: 'No hay stock de la variante nueva o la cantidad no es válida.',
          }),
        );
      }
    }
  });

  return (
    <Card className="p-6">
      <h2 className="mb-1 font-display text-[17px] font-bold">
        Cambio por talle o color
      </h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Es un cambio de prenda, no una devolución de dinero. El precio debe
        coincidir.
      </p>
      <RequiredFields schema={exchangeFormSchema}>
        <form
          onSubmit={submit}
          noValidate
          className="grid gap-4 md:grid-cols-2"
        >
          <SelectField
            label="Ítem vendido"
            placeholder="Elige el ítem"
            options={order.items.map((item) => ({
              value: item.id,
              label: `${item.description} (vendidos ${item.quantity}, cambiados ${item.exchangedQuantity})`,
            }))}
            error={errors.orderItemId?.message}
            {...form.register('orderItemId')}
          />
          <VariantSelect
            label="Variante nueva"
            placeholder="Elige la variante"
            error={errors.newVariantId?.message}
            {...form.register('newVariantId')}
          />
          <TextField
            label="Cantidad"
            inputMode="numeric"
            error={errors.quantity?.message}
            {...form.register('quantity')}
          />
          <TextField
            label="Nota (opcional)"
            error={errors.note?.message}
            {...form.register('note')}
          />
          {error ? (
            <div className="md:col-span-2">
              <Alert tone="error">{error}</Alert>
            </div>
          ) : null}
          <div className="flex gap-2 md:col-span-2">
            <Button type="submit" disabled={exchange.isPending}>
              Registrar cambio
            </Button>
            <Button type="button" variant="outline" onClick={onDone}>
              Cancelar
            </Button>
          </div>
        </form>
      </RequiredFields>
    </Card>
  );
}
