import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { describeError } from '@/shared/api/error-message';
import { usePageSearch } from '@/shared/router/use-page-search';
import { Alert } from '@/shared/ui/alert';
import { Pagination } from '@/shared/ui/pagination';
import { membersQueryOptions } from '../api/queries';
import { MemberRow } from '../components/member-row';

const PAGE_SIZE = 20;

export function MembersPage() {
  const { page, setPage } = usePageSearch();
  const members = useQuery({
    ...membersQueryOptions({ page, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Equipo y roles</h1>
      <p className="text-sm">
        Los roles definen qué módulos ve cada persona. El propietario no se
        edita aquí.
      </p>
      {members.isError ? (
        <Alert tone="error">{describeError(members.error)}</Alert>
      ) : null}
      {members.isPending ? <p role="status">Cargando…</p> : null}
      {members.data ? (
        <>
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Miembros del negocio</caption>
            <thead>
              <tr>
                <th scope="col">Correo</th>
                <th scope="col">Estado</th>
                <th scope="col">Roles</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {members.data.data.map((member) => (
                <MemberRow
                  key={`${member.membershipId}-${member.roles.join(',')}`}
                  member={member}
                />
              ))}
            </tbody>
          </table>
          <Pagination meta={members.data.meta} onPageChange={setPage} />
        </>
      ) : null}
    </section>
  );
}
