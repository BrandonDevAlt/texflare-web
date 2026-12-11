import { zodResolver } from '@hookform/resolvers/zod';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import type { Supplier } from '@/shared/api/entities';
import { applyServerErrors } from '@/shared/forms/apply-server-errors';
import { nullIfEmpty, omitEmpty } from '@/shared/forms/fields';
import { PageHeader } from '@/shared/layout/page-header';
import { useListSearch } from '@/shared/router/use-list-search';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { ListState } from '@/shared/ui/list-state';
import { Pagination } from '@/shared/ui/pagination';
import { SearchInput } from '@/shared/ui/search-input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';
import { TextAreaField } from '@/shared/ui/textarea-field';
import { TextField } from '@/shared/ui/text-field';
import {
  useCreateSupplier,
  useRemoveSupplier,
  useUpdateSupplier,
} from '../api/mutations';
import { suppliersQueryOptions } from '../api/queries';
import { suppliersSearchSchema } from '../search';
import {
  supplierFormSchema,
  type SupplierFormValues,
} from '../forms/supplier.schema';

const PAGE_SIZE = 20;

function SupplierForm({
  supplier,
  onDone,
}: {
  supplier?: Supplier | undefined;
  onDone: () => void;
}) {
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

  const submit = form.handleSubmit(async (values) => {
    setError(undefined);
    try {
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
      } else {
        await create.mutateAsync({
          name: values.name,
          ...(omitEmpty(values.contactName)
            ? { contactName: values.contactName.trim() }
            : {}),
          ...(omitEmpty(values.email) ? { email: values.email.trim() } : {}),
          ...(omitEmpty(values.phone) ? { phone: values.phone.trim() } : {}),
          ...(omitEmpty(values.notes) ? { notes: values.notes.trim() } : {}),
        });
      }
      onDone();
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
    <Card className="p-6">
      <h2 className="mb-4 font-display text-[17px] font-bold">
        {supplier ? `Editar ${supplier.name}` : 'Nuevo proveedor'}
      </h2>
      <form onSubmit={submit} noValidate className="grid gap-4 md:grid-cols-2">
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

function SupplierRow({
  supplier,
  onEdit,
}: {
  supplier: Supplier;
  onEdit: () => void;
}) {
  const remove = useRemoveSupplier();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | undefined>();

  async function confirmRemove() {
    setError(undefined);
    try {
      await remove.mutateAsync(supplier.id);
    } catch (cause) {
      setConfirming(false);
      setError(describeError(cause));
    }
  }

  return (
    <>
      <TableRow>
        <TableCell className="font-semibold">{supplier.name}</TableCell>
        <TableCell>{supplier.contactName ?? '—'}</TableCell>
        <TableCell>{supplier.email ?? '—'}</TableCell>
        <TableCell>{supplier.phone ?? '—'}</TableCell>
        <TableCell>
          {confirming ? (
            <span className="flex items-center gap-2">
              <span>¿Eliminar {supplier.name}?</span>
              <Button
                size="sm"
                variant="destructive"
                disabled={remove.isPending}
                onClick={() => void confirmRemove()}
              >
                Sí, eliminar
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setConfirming(false)}
              >
                No
              </Button>
            </span>
          ) : (
            <span className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                aria-label={`Editar ${supplier.name}`}
                onClick={onEdit}
              >
                Editar
              </Button>
              <Button
                size="sm"
                variant="outline"
                aria-label={`Eliminar ${supplier.name}`}
                onClick={() => setConfirming(true)}
              >
                Eliminar
              </Button>
            </span>
          )}
        </TableCell>
      </TableRow>
      {error ? (
        <TableRow>
          <TableCell colSpan={5}>
            <Alert tone="error">{error}</Alert>
          </TableCell>
        </TableRow>
      ) : null}
    </>
  );
}

export function SuppliersPage() {
  const { search, setSearch } = useListSearch(suppliersSearchSchema);
  const [editing, setEditing] = useState<Supplier | 'new' | undefined>();
  const suppliers = useQuery({
    ...suppliersQueryOptions({
      page: search.page,
      pageSize: PAGE_SIZE,
      q: search.q,
    }),
    placeholderData: keepPreviousData,
  });

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title="Proveedores"
        description="A quién le compras la materia prima."
        actions={
          editing === undefined ? (
            <Button variant="flare" onClick={() => setEditing('new')}>
              <Plus aria-hidden="true" />
              Nuevo proveedor
            </Button>
          ) : null
        }
      />
      {editing !== undefined ? (
        <SupplierForm
          key={editing === 'new' ? 'new' : editing.id}
          supplier={editing === 'new' ? undefined : editing}
          onDone={() => setEditing(undefined)}
        />
      ) : null}
      <SearchInput
        label="Buscar proveedor"
        value={search.q}
        onChange={(q) => setSearch({ q })}
      />
      <ListState
        isPending={suppliers.isPending}
        error={suppliers.error}
        isEmpty={suppliers.data?.data.length === 0}
        emptyText="No hay proveedores que coincidan."
      >
        {suppliers.data ? (
          <>
            <Card className="overflow-hidden">
              <Table>
                <caption className="sr-only">Proveedores</caption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Nombre</TableHead>
                    <TableHead>Contacto</TableHead>
                    <TableHead>Correo</TableHead>
                    <TableHead>Teléfono</TableHead>
                    <TableHead>Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {suppliers.data.data.map((supplier) => (
                    <SupplierRow
                      key={supplier.id}
                      supplier={supplier}
                      onEdit={() => setEditing(supplier)}
                    />
                  ))}
                </TableBody>
              </Table>
            </Card>
            <Pagination
              meta={suppliers.data.meta}
              onPageChange={(page) => setSearch({ page })}
            />
          </>
        ) : null}
      </ListState>
    </section>
  );
}
