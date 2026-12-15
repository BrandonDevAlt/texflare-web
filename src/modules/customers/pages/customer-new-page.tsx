import { useNavigate } from '@tanstack/react-router';
import {
  RecordFormActions,
  RecordView,
  useRecordEditor,
} from '@/shared/layout/record-view';
import { FormStatusProvider } from '@/shared/ui/form-status';
import { CustomerForm } from '../components/customer-form';

const FORM_ID = 'customer-form';
const LIST = { to: '/customers', search: { page: 1, q: '' } };

export function CustomerNewPage() {
  const navigate = useNavigate();
  const editor = useRecordEditor();

  return (
    <RecordView
      breadcrumb={[{ label: 'Clientes', ...LIST }, { label: 'Nuevo' }]}
      title="Nuevo cliente"
      subtitle="Quién te compra y cómo contactarlo."
      controls={
        <RecordFormActions
          formId={FORM_ID}
          dirty={editor.dirty}
          pending={editor.pending}
          onDiscard={editor.discard}
          saveLabel="Crear cliente"
          cancelTo={LIST}
        />
      }
    >
      {editor.guard}
      <FormStatusProvider {...editor.status}>
        <CustomerForm
          formId={FORM_ID}
          hideActions
          onDone={(id?: string) => {
            editor.allowLeave();
            void navigate(
              id
                ? { to: '/customers/$id', params: { id } as never }
                : { ...LIST, search: LIST.search as never },
            );
          }}
        />
      </FormStatusProvider>
    </RecordView>
  );
}
