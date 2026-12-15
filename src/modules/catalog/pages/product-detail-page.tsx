import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from '@tanstack/react-router';
import { Layers, Plus } from 'lucide-react';
import { useState } from 'react';
import { describeError } from '@/shared/api/error-message';
import { canAccess } from '@/shared/auth/can';
import { useSession } from '@/shared/auth/session-context';
import { DeleteAction, RecordError } from '@/shared/layout/delete-action';
import {
  RecordFormActions,
  RecordTabs,
  RecordView,
  SmartButton,
  useRecordEditor,
} from '@/shared/layout/record-view';
import { formatCents } from '@/shared/lib/money';
import { Button } from '@/shared/ui/button';
import { ConfirmDialog } from '@/shared/ui/confirm-dialog';
import { FormDialog } from '@/shared/ui/form-shell';
import { FormStatusProvider } from '@/shared/ui/form-status';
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

const FORM_ID = 'product-form';
const LIST = { to: '/products', search: { page: 1, q: '' } };

export function ProductDetailPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const { user } = useSession();
  const canManage = canAccess(user, ['admin', 'production']);
  const navigate = useNavigate();
  const product = useQuery(productQueryOptions(id));
  const removeProduct = useRemoveProduct();
  const removeVariant = useRemoveVariant();
  const editor = useRecordEditor();
  const [tab, setTab] = useState('variants');
  /** Variant being edited ('new' creates one) in the lines dialog. */
  const [variantForm, setVariantForm] = useState<string | undefined>();
  const [variantToRemove, setVariantToRemove] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();

  async function confirmRemoveVariant() {
    if (!variantToRemove) return;
    setError(undefined);
    try {
      await removeVariant.mutateAsync(variantToRemove);
    } catch (cause) {
      setError(describeError(cause));
    } finally {
      setVariantToRemove(undefined);
    }
  }

  return (
    <ListState
      isPending={product.isPending}
      error={product.error}
      isEmpty={false}
      emptyText=""
    >
      {product.data ? (
        <RecordView
          breadcrumb={[
            { label: 'Catálogo', ...LIST },
            { label: product.data.name },
          ]}
          title={product.data.name}
          subtitle={product.data.category ?? 'Sin categoría'}
          controls={
            canManage ? (
              <>
                <RecordFormActions
                  formId={FORM_ID}
                  dirty={editor.dirty}
                  pending={editor.pending}
                  onDiscard={editor.discard}
                />
                <Button
                  variant="outline"
                  onClick={() => {
                    setTab('variants');
                    setVariantForm('new');
                  }}
                >
                  <Plus aria-hidden="true" />
                  Nueva variante
                </Button>
                <DeleteAction
                  title={`¿Eliminar ${product.data.name}?`}
                  description="También se eliminan sus variantes del catálogo."
                  pending={removeProduct.isPending}
                  onError={setError}
                  onDelete={async () => {
                    await removeProduct.mutateAsync(id);
                    editor.allowLeave();
                    await navigate({ ...LIST, search: LIST.search as never });
                  }}
                />
              </>
            ) : null
          }
          smartButtons={
            <SmartButton
              icon={Layers}
              count={product.data.variants.length}
              label="Variantes"
              onClick={() => setTab('variants')}
            />
          }
        >
          {editor.guard}
          <RecordError message={error} />
          <FormStatusProvider {...editor.status}>
            <ProductForm
              key={`${product.data.id}-${editor.resetKey}`}
              product={product.data}
              formId={FORM_ID}
              hideActions
              onDone={() => undefined}
            />
          </FormStatusProvider>

          <FormDialog
            open={variantForm !== undefined}
            onClose={() => setVariantForm(undefined)}
            title={variantForm === 'new' ? 'Nueva variante' : 'Editar variante'}
          >
            <VariantForm
              key={variantForm}
              productId={id}
              variant={
                variantForm === undefined || variantForm === 'new'
                  ? undefined
                  : product.data.variants.find((v) => v.id === variantForm)
              }
              onDone={() => setVariantForm(undefined)}
            />
          </FormDialog>
          <ConfirmDialog
            open={variantToRemove !== undefined}
            title="¿Eliminar esta variante?"
            isPending={removeVariant.isPending}
            onCancel={() => setVariantToRemove(undefined)}
            onConfirm={() => void confirmRemoveVariant()}
          />

          <RecordTabs
            value={tab}
            onValueChange={setTab}
            tabs={[
              {
                id: 'variants',
                label: 'Variantes',
                count: product.data.variants.length,
                content:
                  product.data.variants.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Este modelo todavía no tiene variantes.
                    </p>
                  ) : (
                    <Table>
                      <caption className="sr-only">
                        Variantes del modelo
                      </caption>
                      <TableHeader>
                        <TableRow className="hover:bg-transparent">
                          <TableHead>SKU</TableHead>
                          <TableHead>Talla</TableHead>
                          <TableHead>Color</TableHead>
                          <TableHead className="text-right">Precio</TableHead>
                          <TableHead className="text-right">Costo</TableHead>
                          <TableHead className="text-right">Mínimo</TableHead>
                          <TableHead>Acciones</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {product.data.variants.map((variant) => (
                          <TableRow key={variant.id}>
                            <TableCell className="font-mono text-[13px] font-semibold">
                              {variant.sku}
                            </TableCell>
                            <TableCell>{variant.size}</TableCell>
                            <TableCell>{variant.color}</TableCell>
                            <TableCell className="text-right tabular-nums">
                              {formatCents(variant.priceCents)}
                            </TableCell>
                            <TableCell className="text-right tabular-nums">
                              {variant.costCents == null
                                ? '—'
                                : formatCents(variant.costCents)}
                            </TableCell>
                            <TableCell className="text-right tabular-nums">
                              {variant.minStock}
                            </TableCell>
                            <TableCell>
                              <span className="flex gap-2">
                                <Button size="sm" variant="outline" asChild>
                                  <Link
                                    to="/recipes/$variantId"
                                    params={{ variantId: variant.id }}
                                    aria-label={`Receta de ${variant.sku}`}
                                  >
                                    Receta
                                  </Link>
                                </Button>
                                {canManage ? (
                                  <>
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
                                      onClick={() =>
                                        setVariantToRemove(variant.id)
                                      }
                                    >
                                      Eliminar
                                    </Button>
                                  </>
                                ) : null}
                              </span>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ),
              },
            ]}
          />
        </RecordView>
      ) : null}
    </ListState>
  );
}
