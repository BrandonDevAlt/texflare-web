import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import { ArrowLeft, Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import { canAccess } from '@/shared/auth/can';
import { useSession } from '@/shared/auth/session-context';
import { PageHeader } from '@/shared/layout/page-header';
import { materialUnitLabels } from '@/shared/lib/labels';
import { VariantSelect } from '@/shared/pickers/pickers';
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
import { recipesListQueryOptions } from '../api/queries';
import { recipesSearchSchema } from '../search';

const PAGE_SIZE = 20;

/** Variants that already have a recipe, plus a picker to configure another. */
export function RecipesPage() {
  const navigate = useNavigate();
  const { user } = useSession();
  const canManage = canAccess(user, ['admin', 'production']);
  const { search, setSearch } = useListSearch(recipesSearchSchema);
  const [variantId, setVariantId] = useState('');
  const recipes = useQuery({
    ...recipesListQueryOptions({
      page: search.page,
      pageSize: PAGE_SIZE,
      ...(search.q ? { search: search.q } : {}),
    }),
    placeholderData: keepPreviousData,
  });

  return (
    <section className="flex flex-col gap-6">
      <Link
        to="/production-orders"
        search={{ page: 1 } as never}
        className="flex items-center gap-1 text-sm text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Producción
      </Link>
      <PageHeader
        title="Recetas"
        description="Qué materia prima lleva cada unidad de una variante. Producción la usa para descontar el material."
      />

      {canManage ? (
        <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <VariantSelect
              label="Configurar otra variante"
              placeholder="Elige una variante"
              value={variantId}
              onChange={(event) => setVariantId(event.target.value)}
            />
          </div>
          <Button
            disabled={variantId === ''}
            onClick={() =>
              void navigate({
                to: '/recipes/$variantId',
                params: { variantId } as never,
              })
            }
          >
            <Plus aria-hidden="true" />
            Abrir receta
          </Button>
        </Card>
      ) : null}

      <SearchInput
        label="Buscar receta"
        placeholder="Producto, SKU, talle o color"
        value={search.q}
        onChange={(q) => setSearch({ q })}
      />
      <ListState
        isPending={recipes.isPending}
        error={recipes.error}
        isEmpty={recipes.data?.data.length === 0}
        emptyText={
          search.q
            ? 'No hay recetas que coincidan.'
            : 'Todavía no configuraste ninguna receta. Elige una variante arriba para empezar.'
        }
      >
        {recipes.data ? (
          <>
            <Card className="overflow-hidden">
              <Table>
                <caption className="sr-only">Recetas configuradas</caption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Variante</TableHead>
                    <TableHead>Materiales por unidad</TableHead>
                    <TableHead className="text-right">
                      <span className="sr-only">Acciones</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recipes.data.data.map((recipe) => (
                    <TableRow key={recipe.variantId}>
                      <TableCell>
                        <Link
                          to="/recipes/$variantId"
                          params={{ variantId: recipe.variantId } as never}
                          className="font-semibold text-primary hover:underline"
                        >
                          {recipe.productName}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {recipe.size} · {recipe.color} · {recipe.sku}
                        </p>
                      </TableCell>
                      <TableCell>
                        <ul className="flex flex-wrap gap-1.5">
                          {recipe.lines.map((line) => (
                            <li key={line.materialId}>
                              <Badge tone="neutral">
                                {line.materialName}:{' '}
                                <span className="tabular-nums">
                                  {line.quantityPerUnit}
                                </span>{' '}
                                {materialUnitLabels[line.unit]}
                              </Badge>
                            </li>
                          ))}
                        </ul>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" asChild>
                          <Link
                            to="/recipes/$variantId"
                            params={{ variantId: recipe.variantId } as never}
                            aria-label={`${canManage ? 'Editar' : 'Ver'} receta de ${recipe.productName} ${recipe.size} ${recipe.color}`}
                          >
                            <Pencil aria-hidden="true" />
                            {canManage ? 'Editar' : 'Ver'}
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
            <Pagination
              meta={recipes.data.meta}
              onPageChange={(page) => setSearch({ page })}
            />
          </>
        ) : null}
      </ListState>
    </section>
  );
}
