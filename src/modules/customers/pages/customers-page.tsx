import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import { useState } from 'react';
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
import { customersQueryOptions } from '../api/queries';
import { CustomerForm } from '../components/customer-form';
import { customersSearchSchema } from '../search';

export function CustomersPage() {
  const { user } = useSession();
  const canManage = canAccess(user, ['admin', 'sales']);
  const { search, setSearch } = useListSearch(customersSearchSchema);
  const [creating, setCreating] = useState(false);
  const customers = useQuery({
    ...customersQueryOptions({ page: search.page, pageSize: 20, q: search.q }),
    placeholderData: keepPreviousData,
  });

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title="Clientes"
        description="Quién te compra y sus datos de contacto."
        actions={
          canManage && !creating ? (
            <Button variant="flare" onClick={() => setCreating(true)}>
              <Plus aria-hidden="true" />
              Nuevo cliente
            </Button>
          ) : null
        }
      />
      {creating ? <CustomerForm onDone={() => setCreating(false)} /> : null}
      <SearchInput
        label="Buscar cliente"
        value={search.q}
        onChange={(q) => setSearch({ q })}
      />
      <ListState
        isPending={customers.isPending}
        error={customers.error}
        isEmpty={customers.data?.data.length === 0}
        emptyText="No hay clientes que coincidan."
      >
        {customers.data ? (
          <>
            <Card className="overflow-hidden">
              <Table>
                <caption className="sr-only">Clientes</caption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Nombre</TableHead>
                    <TableHead>Correo</TableHead>
                    <TableHead>Teléfono</TableHead>
                    <TableHead>Documento</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customers.data.data.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell className="font-semibold">
                        <Link
                          to="/customers/$id"
                          params={{ id: customer.id }}
                          className="text-primary hover:underline"
                        >
                          {customer.name}
                        </Link>
                      </TableCell>
                      <TableCell>{customer.email ?? '—'}</TableCell>
                      <TableCell>{customer.phone ?? '—'}</TableCell>
                      <TableCell>{customer.document ?? '—'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
            <Pagination
              meta={customers.data.meta}
              onPageChange={(page) => setSearch({ page })}
            />
          </>
        ) : null}
      </ListState>
    </section>
  );
}
