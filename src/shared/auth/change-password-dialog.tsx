import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { describeError } from '../api/error-message';
import { useAuthControllerChangePassword } from '../api/generated/endpoints';
import { RequiredFields } from '../forms/required-fields';
import { Alert } from '../ui/alert';
import { Button } from '../ui/button';
import { FormDialog } from '../ui/form-shell';
import { useReportDirty } from '../ui/form-status';
import { PasswordField } from '../ui/password-field';

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Escribe tu contraseña actual'),
    newPassword: z
      .string()
      .min(12, 'La contraseña debe tener al menos 12 caracteres')
      .max(128, 'La contraseña no puede superar 128 caracteres'),
    confirmPassword: z.string(),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Las contraseñas no coinciden',
  });

type Values = z.infer<typeof changePasswordSchema>;

function ChangePasswordForm({ onDone }: { onDone: () => void }) {
  const change = useAuthControllerChangePassword();
  const [error, setError] = useState<string | undefined>();
  const form = useForm<Values>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });
  const errors = form.formState.errors;
  useReportDirty(form.formState.isDirty);

  const submit = form.handleSubmit(async (values) => {
    setError(undefined);
    try {
      await change.mutateAsync({
        data: {
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
        },
      });
      form.reset();
      onDone();
    } catch (cause) {
      setError(
        describeError(cause, { 401: 'La contraseña actual no es correcta.' }),
      );
    }
  });

  return (
    <RequiredFields schema={changePasswordSchema}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-3">
        <PasswordField
          label="Contraseña actual"
          autoComplete="current-password"
          error={errors.currentPassword?.message}
          {...form.register('currentPassword')}
        />
        <PasswordField
          label="Contraseña nueva (mínimo 12 caracteres)"
          autoComplete="new-password"
          error={errors.newPassword?.message}
          {...form.register('newPassword')}
        />
        <PasswordField
          label="Repite la contraseña nueva"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...form.register('confirmPassword')}
        />
        {error ? <Alert tone="error">{error}</Alert> : null}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onDone}>
            Cancelar
          </Button>
          <Button type="submit" disabled={change.isPending}>
            Cambiar contraseña
          </Button>
        </div>
      </form>
    </RequiredFields>
  );
}

export function ChangePasswordDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <FormDialog open={open} onClose={onClose} title="Cambiar contraseña">
      <ChangePasswordForm onDone={onClose} />
    </FormDialog>
  );
}
