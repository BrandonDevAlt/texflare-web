import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/shared/layout/page-header';
import { formatCents } from '@/shared/lib/money';
import { useListSearch } from '@/shared/router/use-list-search';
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
import { variantsQueryOptions } from '../api/queries';
import { variantsSearchSchema } from '../search';

export function VariantsPage() {
  const { search, setSearch } = useListSearch(variantsSearchSchema);
  const variants = useQuery({
    ...variantsQueryOptions({ page: search.page, pageSize: 20, q: search.q }),
    placeholderData: keepPreviousData,
  });

  return (
    <section className="flex flex-col gap-6">
      <Link
        to="/products"
        search={{ page: 1, q: '' } as never}
        className="flex items-center gap-1 text-sm text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Catálogo
      </Link>
      <PageHeader
        title="Variantes"
        description="Todas las combinaciones de talla y color, con su precio."
      />
      <SearchInput
        label="Buscar por SKU, modelo, talla o color"
        value={search.q}
        onChange={(q) => setSearch({ q })}
      />
      <ListState
        isPending={variants.isPending}
        error={variants.error}
        isEmpty={variants.data?.data.length === 0}
        emptyText="No hay variantes que coincidan."
      >
        {variants.data ? (
          <>
            <Card className="overflow-hidden">
              <Table>
                <caption className="sr-only">Variantes</caption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>SKU</TableHead>
                    <TableHead>Modelo</TableHead>
                    <TableHead>Talla</TableHead>
                    <TableHead>Color</TableHead>
                    <TableHead className="text-right">Precio</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {variants.data.data.map((variant) => (
                    <TableRow key={variant.id}>
                      <TableCell className="font-mono text-[13px] font-semibold">
                        {variant.sku}
                      </TableCell>
                      <TableCell>
                        <Link
                          to="/products/$id"
                          params={{ id: variant.productId }}
                          className="text-primary hover:underline"
                        >
                          {variant.productName}
                        </Link>
                      </TableCell>
                      <TableCell>{variant.size}</TableCell>
                      <TableCell>{variant.color}</TableCell>
                      <TableCell className="text-right">
                        {formatCents(variant.priceCents)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
            <Pagination
              meta={variants.data.meta}
              onPageChange={(page) => setSearch({ page })}
            />
          </>
        ) : null}
      </ListState>
    </section>
  );
}
