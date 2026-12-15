import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from '@tanstack/react-router';
import { Boxes, Plus } from 'lucide-react';
import { useState } from 'react';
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
import { Button } from '@/shared/ui/button';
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
import { useRemoveSupplier } from '../api/mutations';
import {
  supplierMaterialsQueryOptions,
  supplierQueryOptions,
} from '../api/queries';
import { SupplierForm } from '../components/supplier-form';

const FORM_ID = 'supplier-form';
const LIST = { to: '/suppliers', search: { page: 1, q: '' } };

export function SupplierDetailPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const { user } = useSession();
  const canManage = canAccess(user, ['admin', 'production']);
  const navigate = useNavigate();
  const supplier = useQuery(supplierQueryOptions(id));
  const materials = useQuery(supplierMaterialsQueryOptions(id));
  const remove = useRemoveSupplier();
  const editor = useRecordEditor();
  const [tab, setTab] = useState('materials');
  const [error, setError] = useState<string | undefined>();

  return (
    <ListState
      isPending={supplier.isPending}
      error={supplier.error}
      isEmpty={false}
      emptyText=""
    >
      {supplier.data ? (
        <RecordView
          breadcrumb={[
            { label: 'Proveedores', ...LIST },
            { label: supplier.data.name },
          ]}
          title={supplier.data.name}
          subtitle={
            [
              supplier.data.contactName,
              supplier.data.email,
              supplier.data.phone,
            ]
              .filter(Boolean)
              .join(' · ') || 'Sin datos de contacto'
          }
          controls={
            canManage ? (
              <>
                <RecordFormActions
                  formId={FORM_ID}
                  dirty={editor.dirty}
                  pending={editor.pending}
                  onDiscard={editor.discard}
                />
                <Button variant="outline" asChild>
                  <Link
                    to="/materials/new"
                    search={{ supplierId: id } as never}
                  >
                    <Plus aria-hidden="true" />
                    Nuevo material
                  </Link>
                </Button>
                <DeleteAction
                  title={`¿Eliminar ${supplier.data.name}?`}
                  description="Los materiales que lo usan conservan su historial."
                  pending={remove.isPending}
                  onError={setError}
                  onDelete={async () => {
                    await remove.mutateAsync(id);
                    editor.allowLeave();
                    await navigate({
                      ...LIST,
                      search: LIST.search as never,
                    });
                  }}
                />
              </>
            ) : null
          }
          smartButtons={
            <SmartButton
              icon={Boxes}
              count={materials.data?.meta.total ?? '—'}
              label="Materiales"
              onClick={() => setTab('materials')}
            />
          }
        >
          {editor.guard}
          <RecordError message={error} />
          <FormStatusProvider {...editor.status}>
            <SupplierForm
              key={`${supplier.data.id}-${editor.resetKey}`}
              supplier={supplier.data}
              formId={FORM_ID}
              onDone={() => undefined}
            />
          </FormStatusProvider>
          <RecordTabs
            value={tab}
            onValueChange={setTab}
            tabs={[
              {
                id: 'materials',
                label: 'Materiales que provee',
                count: materials.data?.meta.total ?? 0,
                content: (
                  <ListState
                    isPending={materials.isPending}
                    error={materials.error}
                    isEmpty={materials.data?.data.length === 0}
                    emptyText="Este proveedor todavía no tiene materiales."
                  >
                    {materials.data ? (
                      <Table>
                        <caption className="sr-only">
                          Materiales del proveedor
                        </caption>
                        <TableHeader>
                          <TableRow className="hover:bg-transparent">
                            <TableHead>Código</TableHead>
                            <TableHead>Material</TableHead>
                            <TableHead className="text-right">Stock</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {materials.data.data.map((material) => (
                            <TableRow key={material.id}>
                              <TableCell className="font-mono text-[13px]">
                                {material.code}
                              </TableCell>
                              <TableCell className="font-semibold">
                                <Link
                                  to="/materials/$id"
                                  params={{ id: material.id }}
                                  className="text-primary hover:underline"
                                >
                                  {material.name}
                                </Link>
                              </TableCell>
                              <TableCell className="text-right tabular-nums">
                                {material.totalStock}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    ) : null}
                  </ListState>
                ),
              },
            ]}
          />
        </RecordView>
      ) : null}
    </ListState>
  );
}
