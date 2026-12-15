import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/shared/ui/button';
import { FormDialog } from '@/shared/ui/form-shell';
import { AddMemberForm } from '../components/add-member-form';
import { describeError } from '@/shared/api/error-message';
import { usePageSearch } from '@/shared/router/use-page-search';
import { PageHeader } from '@/shared/layout/page-header';
import { Alert } from '@/shared/ui/alert';
import { Card } from '@/shared/ui/card';
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';
import { Pagination } from '@/shared/ui/pagination';
import { membersQueryOptions } from '../api/queries';
import { MemberRow } from '../components/member-row';

const PAGE_SIZE = 20;

export function MembersPage() {
  const { page, setPage } = usePageSearch();
  const [adding, setAdding] = useState(false);
  const members = useQuery({
    ...membersQueryOptions({ page, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title="Equipo y roles"
        description="Los roles definen qué módulos ve cada persona. El propietario no se edita aquí."
        actions={
          <Button variant="flare" onClick={() => setAdding(true)}>
            <UserPlus aria-hidden="true" />
            Agregar persona
          </Button>
        }
      />
      <FormDialog
        open={adding}
        onClose={() => setAdding(false)}
        title="Agregar persona"
      >
        <AddMemberForm onDone={() => setAdding(false)} />
      </FormDialog>
      {members.isError ? (
        <Alert tone="error">{describeError(members.error)}</Alert>
      ) : null}
      {members.isPending ? (
        <p role="status" className="text-sm text-muted-foreground">
          Cargando…
        </p>
      ) : null}
      {members.data ? (
        <>
          <Card className="overflow-hidden">
            <Table>
              <caption className="sr-only">Miembros del negocio</caption>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Correo</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Roles</TableHead>
                  <TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.data.data.map((member) => (
                  <MemberRow
                    key={`${member.membershipId}-${member.roles.join(',')}`}
                    member={member}
                  />
                ))}
              </TableBody>
            </Table>
          </Card>
          <Pagination meta={members.data.meta} onPageChange={setPage} />
        </>
      ) : null}
    </section>
  );
}
