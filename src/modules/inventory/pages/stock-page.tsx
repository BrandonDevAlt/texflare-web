import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { stockLevelLabels } from '@/shared/lib/labels';
import { PageHeader } from '@/shared/layout/page-header';
import { BranchSelect } from '@/shared/pickers/pickers';
import { useListSearch } from '@/shared/router/use-list-search';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { ListState } from '@/shared/ui/list-state';
import { Pagination } from '@/shared/ui/pagination';
import { SearchInput } from '@/shared/ui/search-input';
import { SelectField } from '@/shared/ui/select-field';
import { stockLevelTone, StatusBadge } from '@/shared/ui/status-badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';
import { stockQueryOptions } from '../api/queries';
import { stockSearchSchema } from '../search';

export function StockPage() {
  const { search, setSearch } = useListSearch(stockSearchSchema);
  const stock = useQuery({
    ...stockQueryOptions({
      page: search.page,
      pageSize: 20,
      q: search.q,
      branchId: search.branchId,
      low: search.low,
    }),
    placeholderData: keepPreviousData,
  });

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title="Inventario"
        description="Producto terminado por variante y sede."
        actions={
          <>
            <Button variant="outline" asChild>
              <Link to="/inventory/alerts" search={{ page: 1 } as never}>
                Alertas
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/inventory/movements" search={{ page: 1 } as never}>
                Movimientos
              </Link>
            </Button>
          </>
        }
      />
      <div className="flex flex-wrap items-end gap-4">
        <SearchInput
          label="Buscar por SKU, modelo, talla o color"
          value={search.q}
          onChange={(q) => setSearch({ q })}
        />
        <div className="w-56">
          <BranchSelect
            label="Sede"
            placeholder="Todas las sedes"
            value={search.branchId}
            onChange={(event) => setSearch({ branchId: event.target.value })}
          />
        </div>
        <div className="w-56">
          <SelectField
            label="Nivel"
            placeholder="Todos"
            value={search.low ?? ''}
            onChange={(event) =>
              setSearch({
                low:
                  event.target.value === ''
                    ? undefined
                    : (event.target.value as 'true' | 'false'),
              })
            }
            options={[
              { value: 'true', label: 'Solo bajo mínimo' },
              { value: 'false', label: 'Solo con stock normal' },
            ]}
          />
        </div>
      </div>
      <ListState
        isPending={stock.isPending}
        error={stock.error}
        isEmpty={stock.data?.data.length === 0}
        emptyText="No hay stock que coincida con el filtro."
      >
        {stock.data ? (
          <>
            <Card className="overflow-hidden">
              <Table>
                <caption className="sr-only">Stock por variante y sede</caption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>SKU</TableHead>
                    <TableHead>Modelo</TableHead>
                    <TableHead>Talla</TableHead>
                    <TableHead>Color</TableHead>
                    <TableHead>Sede</TableHead>
                    <TableHead className="text-right">Cantidad</TableHead>
                    <TableHead className="text-right">Mínimo</TableHead>
                    <TableHead>Nivel</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stock.data.data.map((row) => (
                    <TableRow key={`${row.variantId}-${row.branchId}`}>
                      <TableCell className="font-semibold">{row.sku}</TableCell>
                      <TableCell>{row.productName}</TableCell>
                      <TableCell>{row.size}</TableCell>
                      <TableCell>{row.color}</TableCell>
                      <TableCell>{row.branchName}</TableCell>
                      <TableCell className="text-right">
                        {row.quantity}
                      </TableCell>
                      <TableCell className="text-right">
                        {row.minStock}
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          label={stockLevelLabels[row.level]}
                          tone={stockLevelTone[row.level]}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
            <Pagination
              meta={stock.data.meta}
              onPageChange={(page) => setSearch({ page })}
            />
          </>
        ) : null}
      </ListState>
    </section>
  );
}
