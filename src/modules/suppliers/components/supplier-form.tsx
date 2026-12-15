import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import type { Supplier } from '@/shared/api/entities';
import { applyServerErrors } from '@/shared/forms/apply-server-errors';
import { nullIfEmpty, omitEmpty } from '@/shared/forms/fields';
import { RequiredFields } from '@/shared/forms/required-fields';
import { Alert } from '@/shared/ui/alert';
import { useReportDirty, useReportPending } from '@/shared/ui/form-status';
import { TextAreaField } from '@/shared/ui/textarea-field';
import { TextField } from '@/shared/ui/text-field';
import { useCreateSupplier, useUpdateSupplier } from '../api/mutations';
import {
  supplierFormSchema,
  type SupplierFormValues,
} from '../forms/supplier.schema';

interface SupplierFormProps {
  supplier?: Supplier | undefined;
  onDone: (savedId?: string) => void;
  formId?: string;
}

/** Fields only: the record page owns Save / Discard. */
export function SupplierForm({ supplier, onDone, formId }: SupplierFormProps) {
  const create = useCreateSupplier();
  const update = useUpdateSupplier();
  const [error, setError] = useState<string | undefined>();
  const form = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierFormSchema),
    defaultValues: {
      name: supplier?.name ?? '',
      contactName: supplier?.contactName ?? '',
      email: supplier?.email ?? '',
      phone: supplier?.phone ?? '',
      notes: supplier?.notes ?? '',
    },
  });
  const errors = form.formState.errors;
  useReportDirty(form.formState.isDirty);
  useReportPending(create.isPending || update.isPending);

  const submit = form.handleSubmit(async (values) => {
    setError(undefined);
    try {
      let savedId: string | undefined;
      if (supplier) {
        await update.mutateAsync({
          id: supplier.id,
          changes: {
            name: values.name,
            contactName: nullIfEmpty(values.contactName),
            email: nullIfEmpty(values.email),
            phone: nullIfEmpty(values.phone),
            notes: nullIfEmpty(values.notes),
          },
        });
        form.reset(values);
      } else {
        const response = await create.mutateAsync({
          name: values.name,
          ...(omitEmpty(values.contactName)
            ? { contactName: values.contactName.trim() }
            : {}),
          ...(omitEmpty(values.email) ? { email: values.email.trim() } : {}),
          ...(omitEmpty(values.phone) ? { phone: values.phone.trim() } : {}),
          ...(omitEmpty(values.notes) ? { notes: values.notes.trim() } : {}),
        });
        const created = (response.data as { id?: unknown } | undefined)?.id;
        savedId = typeof created === 'string' ? created : undefined;
      }
      onDone(savedId);
    } catch (cause) {
      if (
        !applyServerErrors(
          cause,
          ['name', 'contactName', 'email', 'phone', 'notes'],
          form.setError,
        )
      ) {
        setError(describeError(cause, { 404: 'El proveedor ya no existe.' }));
      }
    }
  });

  return (
    <RequiredFields schema={supplierFormSchema}>
      <form
        id={formId}
        onSubmit={submit}
        noValidate
        className="grid gap-5 md:grid-cols-2"
      >
        <TextField
          label="Nombre"
          error={errors.name?.message}
          {...form.register('name')}
        />
        <TextField
          label="Contacto"
          error={errors.contactName?.message}
          {...form.register('contactName')}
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
      </form>
    </RequiredFields>
  );
}
