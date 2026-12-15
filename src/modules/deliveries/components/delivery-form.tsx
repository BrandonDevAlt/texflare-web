import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import type { Delivery } from '@/shared/api/entities';
import { applyServerErrors } from '@/shared/forms/apply-server-errors';
import { omitEmpty } from '@/shared/forms/fields';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { useReportDirty } from '@/shared/ui/form-shell';
import { Card } from '@/shared/ui/card';
import { SelectField } from '@/shared/ui/select-field';
import { orderNumberLabel } from '@/shared/lib/labels';
import { TextField } from '@/shared/ui/text-field';
import { useCreateDelivery, useUpdateDelivery } from '../api/mutations';
import {
  couriersQueryOptions,
  deliverableOrdersQueryOptions,
} from '../api/queries';
import {
  deliveryFormSchema,
  toIso,
  toLocalInput,
  type DeliveryFormValues,
} from '../forms/delivery.schema';
import { RequiredFields } from '@/shared/forms/required-fields';

interface DeliveryFormProps {
  delivery?: Delivery | undefined;
  defaultOrderId?: string | undefined;
  onDone: (id?: string) => void;
  onCancel: () => void;
}

export function DeliveryForm({
  delivery,
  defaultOrderId,
  onDone,
  onCancel,
}: DeliveryFormProps) {
  const create = useCreateDelivery();
  const update = useUpdateDelivery();
  const couriers = useQuery(couriersQueryOptions());
  const orders = useQuery(deliverableOrdersQueryOptions());
  const [error, setError] = useState<string | undefined>();
  const form = useForm<DeliveryFormValues>({
    resolver: zodResolver(deliveryFormSchema),
    defaultValues: {
      orderId: delivery?.orderId ?? defaultOrderId ?? '',
      courierId: delivery?.courierId ?? '',
      route: delivery?.route ?? '',
      address: delivery?.address ?? '',
      scheduledFor: toLocalInput(delivery?.scheduledFor ?? null),
    },
  });
  const errors = form.formState.errors;
  useReportDirty(form.formState.isDirty);

  const submit = form.handleSubmit(async (values) => {
    setError(undefined);
    const scheduledFor = toIso(values.scheduledFor);
    try {
      if (delivery) {
        await update.mutateAsync({
          id: delivery.id,
          changes: {
            courierId: values.courierId === '' ? null : values.courierId,
            route: omitEmpty(values.route) ?? null,
            address: omitEmpty(values.address) ?? null,
            scheduledFor: scheduledFor ?? null,
          },
        });
        onDone(delivery.id);
      } else {
        const response = await create.mutateAsync({
          orderId: values.orderId,
          ...(values.courierId !== '' ? { courierId: values.courierId } : {}),
          ...(omitEmpty(values.route) ? { route: values.route.trim() } : {}),
          ...(omitEmpty(values.address)
            ? { address: values.address.trim() }
            : {}),
          ...(scheduledFor ? { scheduledFor } : {}),
        });
        const created = (response.data as { id?: unknown } | undefined)?.id;
        onDone(typeof created === 'string' ? created : undefined);
      }
    } catch (cause) {
      if (
        !applyServerErrors(
          cause,
          ['orderId', 'route', 'address'],
          form.setError,
        )
      ) {
        setError(
          describeError(cause, {
            409: 'Este pedido ya tiene una entrega activa.',
          }),
        );
      }
    }
  });

  return (
    <RequiredFields schema={deliveryFormSchema}>
      <form onSubmit={submit} noValidate className="grid gap-4 md:grid-cols-2">
        <Card className="grid gap-4 p-6 md:col-span-2 md:grid-cols-2">
          <SelectField
            label="Pedido"
            placeholder="Elige un pedido confirmado"
            disabled={delivery !== undefined}
            options={(orders.data?.data ?? []).map((order) => ({
              value: order.id,
              label: `${orderNumberLabel(order.number)} · ${order.customerName ?? 'Sin cliente'} · ${order.branchName}`,
            }))}
            error={errors.orderId?.message}
            {...form.register('orderId')}
          />
          <SelectField
            label="Repartidor"
            placeholder="Sin asignar"
            options={(couriers.data?.data ?? []).map((courier) => ({
              value: courier.userId,
              label: courier.email,
            }))}
            {...form.register('courierId')}
          />
          <TextField
            label="Ruta (opcional)"
            error={errors.route?.message}
            {...form.register('route')}
          />
          <TextField
            label="Fecha programada"
            type="datetime-local"
            {...form.register('scheduledFor')}
          />
          <div className="md:col-span-2">
            <TextField
              label="Dirección de entrega"
              error={errors.address?.message}
              {...form.register('address')}
            />
          </div>
        </Card>
        {error ? (
          <div className="md:col-span-2">
            <Alert tone="error">{error}</Alert>
          </div>
        ) : null}
        <div className="flex gap-2 md:col-span-2">
          <Button
            type="submit"
            variant="flare"
            disabled={create.isPending || update.isPending}
          >
            {delivery ? 'Guardar cambios' : 'Crear entrega'}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        </div>
      </form>
    </RequiredFields>
  );
}
