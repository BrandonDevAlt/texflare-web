import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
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
import { productsQueryOptions } from '../api/queries';
import { ProductForm } from '../components/product-form';
import { productsSearchSchema } from '../search';

export function ProductsPage() {
  const { user } = useSession();
  const canManage = canAccess(user, ['admin', 'production']);
  const navigate = useNavigate();
  const { search, setSearch } = useListSearch(productsSearchSchema);
  const [creating, setCreating] = useState(false);
  const products = useQuery({
    ...productsQueryOptions({ page: search.page, pageSize: 20, q: search.q }),
    placeholderData: keepPreviousData,
  });

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title="Catálogo"
        description="Modelos de ropa deportiva y sus variantes por talla y color."
        actions={
          <>
            <Button variant="outline" asChild>
              <Link to="/variants" search={{ page: 1, q: '' } as never}>
                Todas las variantes
              </Link>
            </Button>
            {canManage && !creating ? (
              <Button variant="flare" onClick={() => setCreating(true)}>
                <Plus aria-hidden="true" />
                Nuevo modelo
              </Button>
            ) : null}
          </>
        }
      />
      {creating ? (
        <ProductForm
          onDone={(createdId) => {
            setCreating(false);
            if (createdId) {
              void navigate({
                to: '/products/$id',
                params: { id: createdId } as never,
              });
            }
          }}
        />
      ) : null}
      <SearchInput
        label="Buscar modelo"
        value={search.q}
        onChange={(q) => setSearch({ q })}
      />
      <ListState
        isPending={products.isPending}
        error={products.error}
        isEmpty={products.data?.data.length === 0}
        emptyText="No hay modelos que coincidan."
      >
        {products.data ? (
          <>
            <Card className="overflow-hidden">
              <Table>
                <caption className="sr-only">Modelos</caption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Modelo</TableHead>
                    <TableHead>Categoría</TableHead>
                    <TableHead className="text-right">Variantes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.data.data.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-semibold">
                        <Link
                          to="/products/$id"
                          params={{ id: product.id }}
                          className="text-primary hover:underline"
                        >
                          {product.name}
                        </Link>
                      </TableCell>
                      <TableCell>{product.category ?? '—'}</TableCell>
                      <TableCell className="text-right">
                        {product.variantCount}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
            <Pagination
              meta={products.data.meta}
              onPageChange={(page) => setSearch({ page })}
            />
          </>
        ) : null}
      </ListState>
    </section>
  );
}
