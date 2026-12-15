import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import { canAccess } from '@/shared/auth/can';
import { useSession } from '@/shared/auth/session-context';
import { PageHeader } from '@/shared/layout/page-header';
import { useListSearch } from '@/shared/router/use-list-search';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { ListState } from '@/shared/ui/list-state';
import { Pagination } from '@/shared/ui/pagination';
import { SearchInput } from '@/shared/ui/search-input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';
import { suppliersQueryOptions } from '../api/queries';
import { suppliersSearchSchema } from '../search';

const PAGE_SIZE = 20;

export function SuppliersPage() {
  const { user } = useSession();
  const canManage = canAccess(user, ['admin', 'production']);
  const { search, setSearch } = useListSearch(suppliersSearchSchema);
  const suppliers = useQuery({
    ...suppliersQueryOptions({
      page: search.page,
      pageSize: PAGE_SIZE,
      q: search.q,
    }),
    placeholderData: keepPreviousData,
  });

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title="Proveedores"
        description="A quién le compras la materia prima."
        actions={
          canManage ? (
            <Button variant="flare" asChild>
              <Link to="/suppliers/new">
                <Plus aria-hidden="true" />
                Nuevo proveedor
              </Link>
            </Button>
          ) : null
        }
      />
      <SearchInput
        label="Buscar proveedor"
        value={search.q}
        onChange={(q) => setSearch({ q })}
      />
      <ListState
        isPending={suppliers.isPending}
        error={suppliers.error}
        isEmpty={suppliers.data?.data.length === 0}
        emptyText="No hay proveedores que coincidan."
      >
        {suppliers.data ? (
          <>
            <Card className="overflow-hidden">
              <Table>
                <caption className="sr-only">Proveedores</caption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Nombre</TableHead>
                    <TableHead>Contacto</TableHead>
                    <TableHead>Correo</TableHead>
                    <TableHead>Teléfono</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {suppliers.data.data.map((supplier) => (
                    <TableRow key={supplier.id}>
                      <TableCell className="font-semibold">
                        <Link
                          to="/suppliers/$id"
                          params={{ id: supplier.id }}
                          className="text-primary hover:underline"
                        >
                          {supplier.name}
                        </Link>
                      </TableCell>
                      <TableCell>{supplier.contactName ?? '—'}</TableCell>
                      <TableCell>{supplier.email ?? '—'}</TableCell>
                      <TableCell>{supplier.phone ?? '—'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
            <Pagination
              meta={suppliers.data.meta}
              onPageChange={(page) => setSearch({ page })}
            />
          </>
        ) : null}
      </ListState>
    </section>
  );
}
