import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import { applyServerErrors } from '@/shared/forms/apply-server-errors';
import { RequiredFields } from '@/shared/forms/required-fields';
import { roleLabels } from '@/shared/lib/labels';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { useReportDirty } from '@/shared/ui/form-status';
import { TextField } from '@/shared/ui/text-field';
import { useAddMember } from '../api/mutations';
import {
  addMemberFormSchema,
  type AddMemberFormValues,
} from '../forms/member.schema';
import { assignableRoles, toggleRole } from '../forms/roles';

function Credentials({
  email,
  password,
  onDone,
}: {
  email: string;
  password: string;
  onDone: () => void;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(password);
    setCopied(true);
  }

  return (
    <div className="flex flex-col gap-4">
      <Alert tone="success">{email} ya puede entrar.</Alert>
      <p className="text-sm">
        Entrégale esta contraseña temporal en persona o por un canal privado.{' '}
        <strong>No se vuelve a mostrar.</strong> Al entrar, podrá cambiarla
        desde el menú de su cuenta.
      </p>
      <div className="flex items-center gap-2 rounded-md border bg-muted px-3 py-2">
        <output
          aria-label="Contraseña temporal"
          className="flex-1 font-mono text-base break-all select-all"
        >
          {password}
        </output>
        <Button type="button" variant="outline" onClick={() => void copy()}>
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {copied ? 'Copiada' : 'Copiar'}
        </Button>
      </div>
      <div className="flex justify-end">
        <Button type="button" onClick={onDone}>
          Listo
        </Button>
      </div>
    </div>
  );
}

export function AddMemberForm({ onDone }: { onDone: () => void }) {
  const add = useAddMember();
  const [error, setError] = useState<string | undefined>();
  const [created, setCreated] = useState<
    { email: string; password: string } | undefined
  >();
  const form = useForm<AddMemberFormValues>({
    resolver: zodResolver(addMemberFormSchema),
    defaultValues: { email: '', roles: [] },
  });
  const errors = form.formState.errors;
  useReportDirty(form.formState.isDirty && !created);

  const submit = form.handleSubmit(async (values) => {
    setError(undefined);
    try {
      const member = await add.mutateAsync(values);
      form.reset(values);
      if (member.temporaryPassword) {
        setCreated({
          email: member.email,
          password: member.temporaryPassword,
        });
      } else {
        onDone();
      }
    } catch (cause) {
      if (!applyServerErrors(cause, ['email', 'roles'], form.setError)) {
        setError(
          describeError(cause, {
            409: 'Esa persona ya pertenece a tu negocio.',
          }),
        );
      }
    }
  });

  if (created) {
    return <Credentials {...created} onDone={onDone} />;
  }

  return (
    <RequiredFields schema={addMemberFormSchema}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">
          No se envía ningún correo. Si la persona no tiene cuenta, se crea con
          una contraseña temporal que verás una sola vez; si ya tiene cuenta,
          solo se suma a tu negocio.
        </p>
        <TextField
          label="Correo de la persona"
          type="email"
          autoComplete="off"
          error={errors.email?.message}
          {...form.register('email')}
        />
        <Controller
          control={form.control}
          name="roles"
          render={({ field }) => (
            <fieldset className="flex flex-col gap-1">
              <legend className="text-sm font-medium">Roles</legend>
              <div className="flex flex-wrap gap-4">
                {assignableRoles.map((role) => (
                  <label
                    key={role}
                    className="flex min-h-11 items-center gap-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      className="size-4 accent-primary"
                      checked={field.value.includes(role)}
                      onChange={() =>
                        field.onChange(toggleRole(field.value, role))
                      }
                    />
                    {roleLabels[role]}
                  </label>
                ))}
              </div>
              {errors.roles?.message ? (
                <p role="alert" className="text-sm text-destructive">
                  {errors.roles.message}
                </p>
              ) : null}
            </fieldset>
          )}
        />
        {error ? <Alert tone="error">{error}</Alert> : null}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onDone}>
            Cancelar
          </Button>
          <Button type="submit" disabled={add.isPending}>
            Agregar persona
          </Button>
        </div>
      </form>
    </RequiredFields>
  );
}
