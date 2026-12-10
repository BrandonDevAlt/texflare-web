import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { branchesQueryOptions } from '@/shared/api/branches';
import { describeError } from '@/shared/api/error-message';
import { canAccess } from '@/shared/auth/can';
import { useSession } from '@/shared/auth/session-context';
import { usePageSearch } from '@/shared/router/use-page-search';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { Pagination } from '@/shared/ui/pagination';
import { BranchRow } from '../components/branch-row';
import { CreateBranchForm } from '../components/create-branch-form';

const PAGE_SIZE = 20;

export function BranchesPage() {
  const { user } = useSession();
  const canManage = canAccess(user, ['admin']);
  const { page, setPage } = usePageSearch();
  const [creating, setCreating] = useState(false);
  const branches = useQuery({
    ...branchesQueryOptions({ page, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Sedes</h1>
        {canManage && !creating ? (
          <Button onClick={() => setCreating(true)}>Nueva sede</Button>
        ) : null}
      </div>
      {creating ? <CreateBranchForm onDone={() => setCreating(false)} /> : null}
      {branches.isError ? (
        <Alert tone="error">{describeError(branches.error)}</Alert>
      ) : null}
      {branches.isPending ? <p role="status">Cargando…</p> : null}
      {branches.data ? (
        <>
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Sedes del negocio</caption>
            <thead>
              <tr>
                <th scope="col">Nombre</th>
                <th scope="col">Código</th>
                <th scope="col">Dirección</th>
                <th scope="col">Estado</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {branches.data.data.map((branch) => (
                <BranchRow
                  key={`${branch.id}-${branch.name}-${branch.address ?? ''}-${branch.isActive}`}
                  branch={branch}
                  canManage={canManage}
                />
              ))}
            </tbody>
          </table>
          {branches.data.data.length === 0 ? <p>No hay sedes.</p> : null}
          <Pagination meta={branches.data.meta} onPageChange={setPage} />
        </>
      ) : null}
    </section>
  );
}
