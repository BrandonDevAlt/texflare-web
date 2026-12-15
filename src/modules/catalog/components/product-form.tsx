import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import { applyServerErrors } from '@/shared/forms/apply-server-errors';
import { nullIfEmpty, omitEmpty } from '@/shared/forms/fields';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { useReportDirty, useReportPending } from '@/shared/ui/form-status';
import { TextAreaField } from '@/shared/ui/textarea-field';
import { TextField } from '@/shared/ui/text-field';
import { useCreateProduct, useUpdateProduct } from '../api/mutations';
import {
  productFormSchema,
  type ProductFormValues,
} from '../forms/catalog.schema';
import { RequiredFields } from '@/shared/forms/required-fields';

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
  formId?: string;
  hideActions?: boolean;
}

export function ProductForm({
  product,
  onDone,
  formId,
  hideActions = false,
}: ProductFormProps) {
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
  useReportDirty(form.formState.isDirty);
  useReportPending(create.isPending || update.isPending);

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
        form.reset(values);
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
    <RequiredFields schema={productFormSchema}>
      <form
        id={formId}
        onSubmit={submit}
        noValidate
        className="grid gap-4 md:grid-cols-2"
      >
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
