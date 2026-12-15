import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import { useSession } from '@/shared/auth/session-context';
import { applyServerErrors } from '@/shared/forms/apply-server-errors';
import { PageHeader } from '@/shared/layout/page-header';
import { Alert } from '@/shared/ui/alert';
import { Card } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import { useCreateTenant } from '../api/mutations';
import {
  createTenantFormSchema,
  type CreateTenantFormValues,
} from '../forms/tenant.schema';
import { RequiredFields } from '@/shared/forms/required-fields';

export function AdminTenantsPage() {
  const { user } = useSession();
  const create = useCreateTenant();
  const [createdFor, setCreatedFor] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();
  const form = useForm<CreateTenantFormValues>({
    resolver: zodResolver(createTenantFormSchema),
    defaultValues: { businessName: '', branchName: '', ownerEmail: '' },
  });
  const errors = form.formState.errors;

  const submit = form.handleSubmit(async (values) => {
    setError(undefined);
    setCreatedFor(undefined);
    try {
      await create.mutateAsync(values);
      setCreatedFor(values.ownerEmail);
      form.reset();
    } catch (cause) {
      if (
        !applyServerErrors(
          cause,
          ['businessName', 'branchName', 'ownerEmail'],
          form.setError,
        )
      ) {
        setError(describeError(cause));
      }
    }
  });

  if (!user?.isSuperadmin) {
    return <Alert tone="error">Solo el superadmin puede crear negocios.</Alert>;
  }

  return (
    <section className="flex max-w-lg flex-col gap-6">
      <PageHeader
        title="Nuevo negocio"
        description="Crea el negocio con su primera sede. El propietario recibe un enlace para fijar su contraseña."
      />
      <Card className="p-6">
        <RequiredFields schema={createTenantFormSchema}>
          <form onSubmit={submit} noValidate className="flex flex-col gap-4">
            <TextField
              label="Nombre del negocio"
              error={errors.businessName?.message}
              {...form.register('businessName')}
            />
            <TextField
              label="Nombre de la primera sede"
              error={errors.branchName?.message}
              {...form.register('branchName')}
            />
            <TextField
              label="Correo del propietario"
              type="email"
              error={errors.ownerEmail?.message}
              {...form.register('ownerEmail')}
            />
            {error ? <Alert tone="error">{error}</Alert> : null}
            {createdFor ? (
              <Alert tone="success">
                Negocio creado. Se envió un enlace a {createdFor}.
              </Alert>
            ) : null}
            <Button type="submit" variant="flare" disabled={create.isPending}>
              Crear negocio
            </Button>
          </form>
        </RequiredFields>
      </Card>
    </section>
  );
}
