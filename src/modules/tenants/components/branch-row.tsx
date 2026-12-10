import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import type { Branch } from '@/shared/api/response-schemas';
import { applyServerErrors } from '@/shared/forms/apply-server-errors';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import { useDeactivateBranch, useUpdateBranch } from '../api/mutations';
import {
  updateBranchFormSchema,
  type UpdateBranchFormValues,
} from '../forms/branch.schema';

interface BranchRowProps {
  branch: Branch;
  canManage: boolean;
}

export function BranchRow({ branch, canManage }: BranchRowProps) {
  const [mode, setMode] = useState<'view' | 'edit' | 'confirm'>('view');
  const [error, setError] = useState<string | undefined>();
  const update = useUpdateBranch();
  const deactivate = useDeactivateBranch();
  const form = useForm<UpdateBranchFormValues>({
    resolver: zodResolver(updateBranchFormSchema),
    defaultValues: { name: branch.name, address: branch.address ?? '' },
  });

  const save = form.handleSubmit(async (values) => {
    setError(undefined);
    try {
      await update.mutateAsync({
        id: branch.id,
        changes: {
          name: values.name,
          address: values.address === '' ? null : values.address,
        },
      });
      setMode('view');
    } catch (cause) {
      if (!applyServerErrors(cause, ['name', 'address'], form.setError)) {
        setError(describeError(cause, { 404: 'La sede ya no existe.' }));
      }
    }
  });

  async function confirmDeactivate() {
    setError(undefined);
    try {
      await deactivate.mutateAsync(branch.id);
      setMode('view');
    } catch (cause) {
      setMode('view');
      setError(describeError(cause));
    }
  }

  if (mode === 'edit') {
    return (
      <tr>
        <td colSpan={5}>
          <form onSubmit={save} noValidate className="flex flex-col gap-3 py-2">
            <TextField
              label={`Nombre de la sede ${branch.code}`}
              error={form.formState.errors.name?.message}
              {...form.register('name')}
            />
            <TextField
              label="Dirección (vacía la borra)"
              error={form.formState.errors.address?.message}
              {...form.register('address')}
            />
            {error ? <Alert tone="error">{error}</Alert> : null}
            <div className="flex gap-2">
              <Button type="submit" disabled={update.isPending}>
                Guardar
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  form.reset();
                  setError(undefined);
                  setMode('view');
                }}
              >
                Cancelar
              </Button>
            </div>
          </form>
        </td>
      </tr>
    );
  }

  return (
    <>
      <tr>
        <td>{branch.name}</td>
        <td>{branch.code}</td>
        <td>{branch.address ?? '—'}</td>
        <td>{branch.isActive ? 'Activa' : 'Inactiva'}</td>
        <td>
          {canManage && branch.isActive ? (
            mode === 'confirm' ? (
              <span className="flex items-center gap-2">
                <span>¿Desactivar {branch.name}?</span>
                <Button
                  variant="secondary"
                  disabled={deactivate.isPending}
                  onClick={() => void confirmDeactivate()}
                >
                  Sí, desactivar
                </Button>
                <Button variant="secondary" onClick={() => setMode('view')}>
                  No
                </Button>
              </span>
            ) : (
              <span className="flex gap-2">
                <Button
                  variant="secondary"
                  aria-label={`Editar ${branch.name}`}
                  onClick={() => setMode('edit')}
                >
                  Editar
                </Button>
                <Button
                  variant="secondary"
                  aria-label={`Desactivar ${branch.name}`}
                  onClick={() => setMode('confirm')}
                >
                  Desactivar
                </Button>
              </span>
            )
          ) : null}
        </td>
      </tr>
      {error ? (
        <tr>
          <td colSpan={5}>
            <Alert tone="error">{error}</Alert>
          </td>
        </tr>
      ) : null}
    </>
  );
}
