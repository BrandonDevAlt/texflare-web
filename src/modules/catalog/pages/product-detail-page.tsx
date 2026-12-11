import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from '@tanstack/react-router';
import { ArrowLeft, Plus } from 'lucide-react';
import { useState } from 'react';
import { describeError } from '@/shared/api/error-message';
import { canAccess } from '@/shared/auth/can';
import { useSession } from '@/shared/auth/session-context';
import { PageHeader } from '@/shared/layout/page-header';
import { formatCents } from '@/shared/lib/money';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { Card, CardHeader, CardTitle } from '@/shared/ui/card';
import { ListState } from '@/shared/ui/list-state';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';
import { useRemoveProduct, useRemoveVariant } from '../api/mutations';
import { productQueryOptions } from '../api/queries';
import { ProductForm } from '../components/product-form';
import { VariantForm } from '../components/variant-form';

export function ProductDetailPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const { user } = useSession();
  const canManage = canAccess(user, ['admin', 'production']);
  const navigate = useNavigate();
  const product = useQuery(productQueryOptions(id));
  const removeProduct = useRemoveProduct();
  const removeVariant = useRemoveVariant();
  const [editingProduct, setEditingProduct] = useState(false);
  const [variantForm, setVariantForm] = useState<string | 'new' | undefined>();
  const [confirming, setConfirming] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();

  async function run(
    action: () => Promise<unknown>,
    after?: () => Promise<unknown>,
  ) {
    setError(undefined);
    try {
      await action();
      await after?.();
    } catch (cause) {
      setError(describeError(cause));
    } finally {
      setConfirming(undefined);
    }
  }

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
      <ListState
        isPending={product.isPending}
        error={product.error}
        isEmpty={false}
        emptyText=""
      >
        {product.data ? (
          <>
            <PageHeader
              title={product.data.name}
              description={product.data.category ?? 'Sin categoría'}
              actions={
                canManage ? (
                  confirming === 'product' ? (
                    <span className="flex items-center gap-2 text-sm">
                      ¿Eliminar este modelo?
                      <Button
                        variant="destructive"
                        disabled={removeProduct.isPending}
                        onClick={() =>
                          void run(
                            () => removeProduct.mutateAsync(id),
                            () =>
                              navigate({
                                to: '/products',
                                search: { page: 1, q: '' } as never,
                              }),
                          )
                        }
                      >
                        Sí, eliminar
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setConfirming(undefined)}
                      >
                        No
                      </Button>
                    </span>
                  ) : (
                    <>
                      <Button
                        variant="outline"
                        onClick={() => setEditingProduct(true)}
                      >
                        Editar modelo
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setConfirming('product')}
                      >
                        Eliminar modelo
                      </Button>
                    </>
                  )
                ) : null
              }
            />
            {product.data.description ? (
              <p className="text-sm text-muted-foreground">
                {product.data.description}
              </p>
            ) : null}
            {error ? <Alert tone="error">{error}</Alert> : null}
            {editingProduct ? (
              <ProductForm
                product={product.data}
                onDone={() => setEditingProduct(false)}
              />
            ) : null}
            <Card>
              <CardHeader>
                <CardTitle>Variantes</CardTitle>
                {canManage && variantForm === undefined ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setVariantForm('new')}
                  >
                    <Plus aria-hidden="true" />
                    Nueva variante
                  </Button>
                ) : null}
              </CardHeader>
              <div className="flex flex-col gap-4 py-5">
                {variantForm !== undefined ? (
                  <div className="px-6">
                    <VariantForm
                      key={variantForm}
                      productId={id}
                      variant={
                        variantForm === 'new'
                          ? undefined
                          : product.data.variants.find(
                              (v) => v.id === variantForm,
                            )
                      }
                      onDone={() => setVariantForm(undefined)}
                    />
                  </div>
                ) : null}
                {product.data.variants.length === 0 ? (
                  <p className="px-6 text-sm text-muted-foreground">
                    Este modelo todavía no tiene variantes.
                  </p>
                ) : (
                  <Table>
                    <caption className="sr-only">Variantes del modelo</caption>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead>SKU</TableHead>
                        <TableHead>Talla</TableHead>
                        <TableHead>Color</TableHead>
                        <TableHead className="text-right">Precio</TableHead>
                        <TableHead className="text-right">Costo</TableHead>
                        <TableHead className="text-right">Mínimo</TableHead>
                        {canManage ? <TableHead>Acciones</TableHead> : null}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {product.data.variants.map((variant) => (
                        <TableRow key={variant.id}>
                          <TableCell className="font-semibold">
                            {variant.sku}
                          </TableCell>
                          <TableCell>{variant.size}</TableCell>
                          <TableCell>{variant.color}</TableCell>
                          <TableCell className="text-right">
                            {formatCents(variant.priceCents)}
                          </TableCell>
                          <TableCell className="text-right">
                            {variant.costCents == null
                              ? '—'
                              : formatCents(variant.costCents)}
                          </TableCell>
                          <TableCell className="text-right">
                            {variant.minStock}
                          </TableCell>
                          {canManage ? (
                            <TableCell>
                              {confirming === variant.id ? (
                                <span className="flex items-center gap-2">
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    disabled={removeVariant.isPending}
                                    onClick={() =>
                                      void run(() =>
                                        removeVariant.mutateAsync(variant.id),
                                      )
                                    }
                                  >
                                    Sí, eliminar
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setConfirming(undefined)}
                                  >
                                    No
                                  </Button>
                                </span>
                              ) : (
                                <span className="flex gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    aria-label={`Editar ${variant.sku}`}
                                    onClick={() => setVariantForm(variant.id)}
                                  >
                                    Editar
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    aria-label={`Eliminar ${variant.sku}`}
                                    onClick={() => setConfirming(variant.id)}
                                  >
                                    Eliminar
                                  </Button>
                                </span>
                              )}
                            </TableCell>
                          ) : null}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
            </Card>
          </>
        ) : null}
      </ListState>
    </section>
  );
}
