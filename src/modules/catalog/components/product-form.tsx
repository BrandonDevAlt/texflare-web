import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import { applyServerErrors } from '@/shared/forms/apply-server-errors';
import { nullIfEmpty, omitEmpty } from '@/shared/forms/fields';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { TextAreaField } from '@/shared/ui/textarea-field';
import { TextField } from '@/shared/ui/text-field';
import { useCreateProduct, useUpdateProduct } from '../api/mutations';
import {
  productFormSchema,
  type ProductFormValues,
} from '../forms/catalog.schema';

interface ProductFormProps {
  product?:
    | {
        id: string;
        name: string;
        category: string | null;
        description: string | null;
      }
    | undefined;
  onDone: (createdId?: string) => void;
}

export function ProductForm({ product, onDone }: ProductFormProps) {
  const create = useCreateProduct();
  const update = useUpdateProduct();
  const [error, setError] = useState<string | undefined>();
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: product?.name ?? '',
      category: product?.category ?? '',
      description: product?.description ?? '',
    },
  });
  const errors = form.formState.errors;

  const submit = form.handleSubmit(async (values) => {
    setError(undefined);
    try {
      if (product) {
        await update.mutateAsync({
          id: product.id,
          changes: {
            name: values.name,
            category: nullIfEmpty(values.category),
            description: nullIfEmpty(values.description),
          },
        });
        onDone();
      } else {
        const response = await create.mutateAsync({
          name: values.name,
          ...(omitEmpty(values.category)
            ? { category: values.category.trim() }
            : {}),
          ...(omitEmpty(values.description)
            ? { description: values.description.trim() }
            : {}),
        });
        const created = (response.data as { id?: unknown } | undefined)?.id;
        onDone(typeof created === 'string' ? created : undefined);
      }
    } catch (cause) {
      if (
        !applyServerErrors(
          cause,
          ['name', 'category', 'description'],
          form.setError,
        )
      ) {
        setError(describeError(cause));
      }
    }
  });

  return (
    <Card className="p-6">
      <h2 className="mb-4 font-display text-[17px] font-bold">
        {product ? `Editar ${product.name}` : 'Nuevo modelo'}
      </h2>
      <form onSubmit={submit} noValidate className="grid gap-4 md:grid-cols-2">
        <TextField
          label="Nombre del modelo"
          error={errors.name?.message}
          {...form.register('name')}
        />
        <TextField
          label="Categoría"
          error={errors.category?.message}
          {...form.register('category')}
        />
        <div className="md:col-span-2">
          <TextAreaField
            label="Descripción"
            error={errors.description?.message}
            {...form.register('description')}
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
          <Button type="button" variant="outline" onClick={() => onDone()}>
            Cancelar
          </Button>
        </div>
      </form>
    </Card>
  );
}
