import { useNavigate, useSearch } from '@tanstack/react-router';
import { z } from 'zod';
import {
  RecordFormActions,
  RecordView,
  useRecordEditor,
} from '@/shared/layout/record-view';
import { FormStatusProvider } from '@/shared/ui/form-status';
import { MaterialForm } from '../components/material-form';

const FORM_ID = 'material-form';
const LIST = { to: '/materials', search: { page: 1, q: '' } };
const newSearchSchema = z.object({
  supplierId: z.string().optional().catch(undefined),
});

export function MaterialNewPage() {
  const navigate = useNavigate();
  const editor = useRecordEditor();
  const search = newSearchSchema.parse(useSearch({ strict: false }));

  return (
    <RecordView
      breadcrumb={[{ label: 'Materia prima', ...LIST }, { label: 'Nuevo' }]}
      title="Nuevo material"
      subtitle="Telas, hilos, cierres y demás insumos."
      controls={
        <RecordFormActions
          formId={FORM_ID}
          dirty={editor.dirty}
          pending={editor.pending}
          onDiscard={editor.discard}
          saveLabel="Crear material"
          cancelTo={LIST}
        />
      }
    >
      {editor.guard}
      <FormStatusProvider {...editor.status}>
        <MaterialForm
          formId={FORM_ID}
          hideActions
          defaultSupplierId={search.supplierId}
          onDone={(id?: string) => {
            editor.allowLeave();
            void navigate(
              id
                ? { to: '/materials/$id', params: { id } as never }
                : { ...LIST, search: LIST.search as never },
            );
          }}
        />
      </FormStatusProvider>
    </RecordView>
  );
}
