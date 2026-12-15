import { useNavigate } from '@tanstack/react-router';
import { RecordView, useRecordEditor } from '@/shared/layout/record-view';
import { FormStatusProvider } from '@/shared/ui/form-status';
import { ProductionForm } from '../components/production-form';

const LIST = { to: '/production-orders', search: { page: 1 } };

export function NewProductionPage() {
  const navigate = useNavigate();
  const editor = useRecordEditor();

  return (
    <RecordView
      bare
      breadcrumb={[{ label: 'Producción', ...LIST }, { label: 'Nueva orden' }]}
      title="Nueva orden de producción"
      subtitle="Se crea planificada; la materia prima se consume al iniciarla."
    >
      {editor.guard}
      <FormStatusProvider {...editor.status}>
        <ProductionForm
          onCancel={() =>
            void navigate({ ...LIST, search: LIST.search as never })
          }
          onDone={(id) => {
            editor.allowLeave();
            void navigate(
              id
                ? { to: '/production-orders/$id', params: { id } as never }
                : { ...LIST, search: LIST.search as never },
            );
          }}
        />
      </FormStatusProvider>
    </RecordView>
  );
}
