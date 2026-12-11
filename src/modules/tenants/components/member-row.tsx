import { useState } from 'react';
import { describeError } from '@/shared/api/error-message';
import { roleLabels } from '@/shared/lib/labels';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { TableCell, TableRow } from '@/shared/ui/table';
import { useSetMemberRoles } from '../api/mutations';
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
          <Button
            disabled={setRoles.isPending || sameRoles(draft, saved)}
            aria-label={`Guardar roles de ${member.email}`}
            onClick={() => void save()}
          >
            Guardar
          </Button>
        )}
      </TableCell>
    </TableRow>
  );
}
