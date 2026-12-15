import { useNavigate } from '@tanstack/react-router';
import { FormStatusProvider } from '@/shared/ui/form-status';
import {
  RecordFormActions,
  RecordView,
  useRecordEditor,
} from '@/shared/layout/record-view';
import { SupplierForm } from '../components/supplier-form';

const FORM_ID = 'supplier-form';
const LIST = { to: '/suppliers', search: { page: 1, q: '' } };

export function SupplierNewPage() {
  const navigate = useNavigate();
  const editor = useRecordEditor();

  return (
    <RecordView
      breadcrumb={[{ label: 'Proveedores', ...LIST }, { label: 'Nuevo' }]}
      title="Nuevo proveedor"
      subtitle="A quién le compras la materia prima."
      controls={
        <RecordFormActions
          formId={FORM_ID}
          dirty={editor.dirty}
          pending={editor.pending}
          onDiscard={editor.discard}
          saveLabel="Crear proveedor"
          cancelTo={LIST}
        />
      }
    >
      {editor.guard}
      <FormStatusProvider {...editor.status}>
        <SupplierForm
          formId={FORM_ID}
          onDone={(id?: string) => {
            editor.allowLeave();
            void navigate(
              id
                ? { to: '/suppliers/$id', params: { id } as never }
                : { ...LIST, search: LIST.search as never },
            );
          }}
        />
      </FormStatusProvider>
    </RecordView>
  );
}
