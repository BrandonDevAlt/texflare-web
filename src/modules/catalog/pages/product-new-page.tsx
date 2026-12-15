import { useNavigate } from '@tanstack/react-router';
import {
  RecordFormActions,
  RecordView,
  useRecordEditor,
} from '@/shared/layout/record-view';
import { FormStatusProvider } from '@/shared/ui/form-status';
import { ProductForm } from '../components/product-form';

const FORM_ID = 'product-form';
const LIST = { to: '/products', search: { page: 1, q: '' } };

export function ProductNewPage() {
  const navigate = useNavigate();
  const editor = useRecordEditor();

  return (
    <RecordView
      breadcrumb={[{ label: 'Catálogo', ...LIST }, { label: 'Nuevo modelo' }]}
      title="Nuevo modelo"
      subtitle="Al guardar podrás agregar sus variantes (talla y color)."
      controls={
        <RecordFormActions
          formId={FORM_ID}
          dirty={editor.dirty}
          pending={editor.pending}
          onDiscard={editor.discard}
          saveLabel="Crear modelo"
          cancelTo={LIST}
        />
      }
    >
      {editor.guard}
      <FormStatusProvider {...editor.status}>
        <ProductForm
          formId={FORM_ID}
          hideActions
          onDone={(id?: string) => {
            editor.allowLeave();
            void navigate(
              id
                ? { to: '/products/$id', params: { id } as never }
                : { ...LIST, search: LIST.search as never },
            );
          }}
        />
      </FormStatusProvider>
    </RecordView>
  );
}
