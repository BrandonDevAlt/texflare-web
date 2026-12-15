import { KeyRound, UserMinus } from 'lucide-react';
import { useState } from 'react';
import { useSession } from '@/shared/auth/session-context';
import { describeError } from '@/shared/api/error-message';
import { roleLabels } from '@/shared/lib/labels';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { ConfirmDialog } from '@/shared/ui/confirm-dialog';
import { FormDialog } from '@/shared/ui/form-shell';
import { TableCell, TableRow } from '@/shared/ui/table';
import {
  useRemoveMember,
  useResetMemberPassword,
  useSetMemberRoles,
} from '../api/mutations';
import { Credentials } from './credentials';
import type { Member } from '../api/schemas';
import {
  assignableRoles,
  isAssignable,
  sameRoles,
  toggleRole,
  type AssignableRole,
} from '../forms/roles';

export function MemberRow({ member }: { member: Member }) {
  const saved = member.roles.filter(isAssignable);
  const [draft, setDraft] = useState<AssignableRole[]>(saved);
  const [error, setError] = useState<string | undefined>();
  const [done, setDone] = useState(false);
  const setRoles = useSetMemberRoles();
  const reset = useResetMemberPassword();
  const remove = useRemoveMember();
  const { user } = useSession();
  const isSelf = user?.email.toLowerCase() === member.email.toLowerCase();
  const [confirming, setConfirming] = useState<
    'reset' | 'remove' | undefined
  >();
  const [temporary, setTemporary] = useState<string | undefined>();

  async function resetPassword() {
    setError(undefined);
    try {
      const result = await reset.mutateAsync(member.membershipId);
      setConfirming(undefined);
      setTemporary(result.temporaryPassword);
    } catch (cause) {
      setConfirming(undefined);
      setError(describeError(cause, { 404: 'El miembro ya no existe.' }));
    }
  }

  async function removeMember() {
    setError(undefined);
    try {
      await remove.mutateAsync(member.membershipId);
    } catch (cause) {
      setConfirming(undefined);
      setError(describeError(cause, { 404: 'El miembro ya no existe.' }));
    }
  }

  async function save() {
    setError(undefined);
    setDone(false);
    try {
      await setRoles.mutateAsync({ id: member.membershipId, roles: draft });
      setDone(true);
    } catch (cause) {
      setError(describeError(cause, { 404: 'El miembro ya no existe.' }));
    }
  }

  return (
    <TableRow>
      <TableCell className="font-semibold">{member.email}</TableCell>
      <TableCell>
        <Badge tone={member.isActive ? 'success' : 'neutral'} dot>
          {member.isActive ? 'Activo' : 'Inactivo'}
        </Badge>
      </TableCell>
      <TableCell>
        {member.isOwner ? (
          <span>{roleLabels.owner}</span>
        ) : (
          <fieldset className="flex flex-wrap gap-3">
            <legend className="sr-only">Roles de {member.email}</legend>
            {assignableRoles.map((role) => (
              <label
                key={role}
                className="flex min-h-11 items-center gap-2 text-sm"
              >
                <input
                  type="checkbox"
                  className="size-4 accent-primary"
                  checked={draft.includes(role)}
                  onChange={() => {
                    setDone(false);
                    setDraft((current) => toggleRole(current, role));
                  }}
                />
                {roleLabels[role]}
              </label>
            ))}
          </fieldset>
        )}
        {error ? <Alert tone="error">{error}</Alert> : null}
        {done ? <Alert tone="success">Roles guardados.</Alert> : null}
      </TableCell>
      <TableCell>
        {member.isOwner ? null : (
          <div className="flex flex-wrap gap-2">
            <Button
              disabled={setRoles.isPending || sameRoles(draft, saved)}
              aria-label={`Guardar roles de ${member.email}`}
              onClick={() => void save()}
            >
              Guardar
            </Button>
            {isSelf ? null : (
              <>
                <Button
                  variant="outline"
                  aria-label={`Restablecer contraseña de ${member.email}`}
                  onClick={() => setConfirming('reset')}
                >
                  <KeyRound aria-hidden="true" />
                  Contraseña
                </Button>
                <Button
                  variant="outline"
                  aria-label={`Quitar a ${member.email} del negocio`}
                  onClick={() => setConfirming('remove')}
                >
                  <UserMinus aria-hidden="true" />
                  Quitar
                </Button>
              </>
            )}
          </div>
        )}
        <ConfirmDialog
          open={confirming === 'reset'}
          onCancel={() => setConfirming(undefined)}
          onConfirm={() => void resetPassword()}
          isPending={reset.isPending}
          title="Restablecer contraseña"
          description={`Se generará una contraseña temporal nueva para ${member.email} y se cerrarán sus sesiones abiertas. La actual dejará de funcionar.`}
          confirmLabel="Generar contraseña"
        />
        <ConfirmDialog
          open={confirming === 'remove'}
          onCancel={() => setConfirming(undefined)}
          onConfirm={() => void removeMember()}
          isPending={remove.isPending}
          title="Quitar del negocio"
          description={`${member.email} perderá el acceso de inmediato. Su cuenta y los registros que hizo se conservan; puedes volver a agregarla cuando quieras.`}
          confirmLabel="Quitar"
        />
        <FormDialog
          open={temporary !== undefined}
          onClose={() => setTemporary(undefined)}
          title="Contraseña restablecida"
        >
          {temporary ? (
            <Credentials
              email={member.email}
              password={temporary}
              headline={`Nueva contraseña para ${member.email}.`}
              onDone={() => setTemporary(undefined)}
            />
          ) : null}
        </FormDialog>
      </TableCell>
    </TableRow>
  );
}
