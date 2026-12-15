import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { branchesQueryOptions } from '@/shared/api/branches';
import { describeError } from '@/shared/api/error-message';
import { canAccess } from '@/shared/auth/can';
import { useSession } from '@/shared/auth/session-context';
import { usePageSearch } from '@/shared/router/use-page-search';
import { PageHeader } from '@/shared/layout/page-header';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { Pagination } from '@/shared/ui/pagination';
import { Card } from '@/shared/ui/card';
import { FormDialog } from '@/shared/ui/form-shell';
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';
import { Plus } from 'lucide-react';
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
    <section className="flex flex-col gap-6">
      <PageHeader
        title="Sedes"
        description="Puntos físicos de tu negocio: stock, producción y entregas se separan por sede."
        actions={
          canManage ? (
            <Button variant="flare" onClick={() => setCreating(true)}>
              <Plus aria-hidden="true" />
              Nueva sede
            </Button>
          ) : null
        }
      />
      <FormDialog
        open={creating}
        onClose={() => setCreating(false)}
        title="Nueva sede"
      >
        <CreateBranchForm onDone={() => setCreating(false)} />
      </FormDialog>
      {branches.isError ? (
        <Alert tone="error">{describeError(branches.error)}</Alert>
      ) : null}
      {branches.isPending ? (
        <p role="status" className="text-sm text-muted-foreground">
          Cargando…
        </p>
      ) : null}
      {branches.data ? (
        <>
          <Card className="overflow-hidden">
            <Table>
              <caption className="sr-only">Sedes del negocio</caption>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Nombre</TableHead>
                  <TableHead>Código</TableHead>
                  <TableHead>Dirección</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {branches.data.data.map((branch) => (
                  <BranchRow
                    key={`${branch.id}-${branch.name}-${branch.address ?? ''}-${branch.isActive}`}
                    branch={branch}
                    canManage={canManage}
                  />
                ))}
              </TableBody>
            </Table>
          </Card>
          {branches.data.data.length === 0 ? (
            <p className="text-sm text-muted-foreground">No hay sedes.</p>
          ) : null}
          <Pagination meta={branches.data.meta} onPageChange={setPage} />
        </>
      ) : null}
    </section>
  );
}
