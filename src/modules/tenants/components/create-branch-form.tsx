import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import { applyServerErrors } from '@/shared/forms/apply-server-errors';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import { useCreateBranch } from '../api/mutations';
import {
  createBranchFormSchema,
  type CreateBranchFormValues,
} from '../forms/branch.schema';

export function CreateBranchForm({ onDone }: { onDone: () => void }) {
  const create = useCreateBranch();
  const [error, setError] = useState<string | undefined>();
  const form = useForm<CreateBranchFormValues>({
    resolver: zodResolver(createBranchFormSchema),
    defaultValues: { name: '', code: '', address: '' },
  });
  const errors = form.formState.errors;

  const submit = form.handleSubmit(async ({ address, ...values }) => {
    setError(undefined);
    try {
      await create.mutateAsync(
        address === '' ? values : { ...values, address },
      );
      form.reset();
      onDone();
    } catch (cause) {
      if (
        !applyServerErrors(cause, ['name', 'code', 'address'], form.setError)
      ) {
        setError(
          describeError(cause, {
            409: 'Ya existe una sede con ese código en tu negocio.',
          }),
        );
      }
    }
  });

  return (
    <form onSubmit={submit} noValidate className="flex max-w-md flex-col gap-3">
      <TextField
        label="Nombre de la sede"
        error={errors.name?.message}
        {...form.register('name')}
      />
      <TextField
        label="Código (minúsculas, números y guiones)"
        error={errors.code?.message}
        {...form.register('code')}
      />
      <TextField
        label="Dirección (opcional)"
        error={errors.address?.message}
        {...form.register('address')}
      />
      {error ? <Alert tone="error">{error}</Alert> : null}
      <div className="flex gap-2">
        <Button type="submit" disabled={create.isPending}>
          Crear sede
        </Button>
        <Button type="button" variant="secondary" onClick={onDone}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
