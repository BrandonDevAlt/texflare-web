import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import type { Customer } from '@/shared/api/entities';
import { applyServerErrors } from '@/shared/forms/apply-server-errors';
import { nullIfEmpty, omitEmpty } from '@/shared/forms/fields';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { TextAreaField } from '@/shared/ui/textarea-field';
import { TextField } from '@/shared/ui/text-field';
import { useCreateCustomer, useUpdateCustomer } from '../api/mutations';
import {
  customerFormSchema,
  type CustomerFormValues,
} from '../forms/customer.schema';

const fields = [
  'name',
  'email',
  'phone',
  'document',
  'address',
  'notes',
] as const;

export function CustomerForm({
  customer,
  onDone,
}: {
  customer?: Customer | undefined;
  onDone: () => void;
}) {
  const create = useCreateCustomer();
  const update = useUpdateCustomer();
  const [error, setError] = useState<string | undefined>();
  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: {
      name: customer?.name ?? '',
      email: customer?.email ?? '',
      phone: customer?.phone ?? '',
      document: customer?.document ?? '',
      address: customer?.address ?? '',
      notes: customer?.notes ?? '',
    },
  });
  const errors = form.formState.errors;

  const submit = form.handleSubmit(async (values) => {
    setError(undefined);
    try {
      if (customer) {
        await update.mutateAsync({
          id: customer.id,
          changes: {
            name: values.name,
            email: nullIfEmpty(values.email),
            phone: nullIfEmpty(values.phone),
            document: nullIfEmpty(values.document),
            address: nullIfEmpty(values.address),
            notes: nullIfEmpty(values.notes),
          },
        });
      } else {
        await create.mutateAsync({
          name: values.name,
          ...(omitEmpty(values.email) ? { email: values.email.trim() } : {}),
          ...(omitEmpty(values.phone) ? { phone: values.phone.trim() } : {}),
          ...(omitEmpty(values.document)
            ? { document: values.document.trim() }
            : {}),
          ...(omitEmpty(values.address)
            ? { address: values.address.trim() }
            : {}),
          ...(omitEmpty(values.notes) ? { notes: values.notes.trim() } : {}),
        });
      }
      onDone();
    } catch (cause) {
      if (!applyServerErrors(cause, fields, form.setError)) {
        setError(describeError(cause, { 404: 'El cliente ya no existe.' }));
      }
    }
  });

  return (
    <Card className="p-6">
      <h2 className="mb-4 font-display text-[17px] font-bold">
        {customer ? `Editar ${customer.name}` : 'Nuevo cliente'}
      </h2>
      <form onSubmit={submit} noValidate className="grid gap-4 md:grid-cols-2">
        <TextField
          label="Nombre"
          error={errors.name?.message}
          {...form.register('name')}
        />
        <TextField
          label="Correo"
          type="email"
          error={errors.email?.message}
          {...form.register('email')}
        />
        <TextField
          label="Teléfono"
          error={errors.phone?.message}
          {...form.register('phone')}
        />
        <TextField
          label="Documento"
          error={errors.document?.message}
          {...form.register('document')}
        />
        <div className="md:col-span-2">
          <TextField
            label="Dirección"
            error={errors.address?.message}
            {...form.register('address')}
          />
        </div>
        <div className="md:col-span-2">
          <TextAreaField
            label="Notas"
            error={errors.notes?.message}
            {...form.register('notes')}
          />
        </div>
        {error ? (
          <div className="md:col-span-2">
            <Alert tone="error">{error}</Alert>
          </div>
        ) : null}
        <div className="flex gap-2 md:col-span-2">
          <Button type="submit" disabled={create.isPending || update.isPending}>
            Guardar
          </Button>
          <Button type="button" variant="outline" onClick={onDone}>
            Cancelar
          </Button>
        </div>
      </form>
    </Card>
  );
}
