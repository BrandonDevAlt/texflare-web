import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { formatCents } from '@/shared/lib/money';
import { materialUnitLabels } from '@/shared/lib/labels';
import { PageHeader } from '@/shared/layout/page-header';
import { useListSearch } from '@/shared/router/use-list-search';
import { Badge } from '@/shared/ui/badge';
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
import { materialsQueryOptions } from '../api/queries';
import { MaterialForm } from '../components/material-form';
import { materialsSearchSchema } from '../search';

const PAGE_SIZE = 20;

export function MaterialsPage() {
  const { search, setSearch } = useListSearch(materialsSearchSchema);
  const [creating, setCreating] = useState(false);
  const materials = useQuery({
    ...materialsQueryOptions({
      page: search.page,
      pageSize: PAGE_SIZE,
      q: search.q,
    }),
    placeholderData: keepPreviousData,
  });

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title="Materia prima"
        description="Telas, hilos, cierres y demás insumos, con su stock total."
        actions={
          <>
            <Button variant="outline" asChild>
              <Link to="/materials/alerts">Alertas de stock</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/material-movements">Movimientos</Link>
            </Button>
            {creating ? null : (
              <Button variant="flare" onClick={() => setCreating(true)}>
                <Plus aria-hidden="true" />
                Nuevo material
              </Button>
            )}
          </>
        }
      />
      {creating ? <MaterialForm onDone={() => setCreating(false)} /> : null}
      <SearchInput
        label="Buscar material"
        value={search.q}
        onChange={(q) => setSearch({ q })}
      />
      <ListState
        isPending={materials.isPending}
        error={materials.error}
        isEmpty={materials.data?.data.length === 0}
        emptyText="No hay materiales que coincidan."
      >
        {materials.data ? (
          <>
            <Card className="overflow-hidden">
              <Table>
                <caption className="sr-only">Materiales</caption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Código</TableHead>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Unidad</TableHead>
                    <TableHead className="text-right">Costo</TableHead>
                    <TableHead className="text-right">Stock</TableHead>
                    <TableHead>Estado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {materials.data.data.map((material) => {
                    const low = material.totalStock <= material.minStock;
                    return (
                      <TableRow key={material.id}>
                        <TableCell>{material.code}</TableCell>
                        <TableCell className="font-semibold">
                          <Link
                            to="/materials/$id"
                            params={{ id: material.id }}
                            className="text-primary hover:underline"
                          >
                            {material.name}
                          </Link>
                        </TableCell>
                        <TableCell>
                          {materialUnitLabels[material.unit]}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCents(material.unitCostCents)}
                        </TableCell>
                        <TableCell className="text-right">
                          {material.totalStock}
                        </TableCell>
                        <TableCell>
                          <Badge tone={low ? 'warning' : 'success'} dot>
                            {low ? 'Bajo mínimo' : 'Normal'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
            <Pagination
              meta={materials.data.meta}
              onPageChange={(page) => setSearch({ page })}
            />
          </>
        ) : null}
      </ListState>
    </section>
  );
}
