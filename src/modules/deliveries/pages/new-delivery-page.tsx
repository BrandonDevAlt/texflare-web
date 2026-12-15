import { useNavigate, useSearch } from '@tanstack/react-router';
import { RecordView, useRecordEditor } from '@/shared/layout/record-view';
import { FormStatusProvider } from '@/shared/ui/form-status';
import { DeliveryForm } from '../components/delivery-form';
import { newDeliverySearchSchema } from '../search';

const LIST = { to: '/deliveries', search: { page: 1 } };

export function NewDeliveryPage() {
  const navigate = useNavigate();
  const search = newDeliverySearchSchema.parse(useSearch({ strict: false }));
  const editor = useRecordEditor();

  return (
    <RecordView
      bare
      breadcrumb={[{ label: 'Distribución', ...LIST }, { label: 'Nueva' }]}
      title="Nueva entrega"
      subtitle="Una sola entrega activa por pedido."
    >
      {editor.guard}
      <FormStatusProvider {...editor.status}>
        <DeliveryForm
          defaultOrderId={search.orderId}
          onCancel={() =>
            void navigate({ ...LIST, search: LIST.search as never })
          }
          onDone={(id) => {
            editor.allowLeave();
            void navigate(
              id
                ? { to: '/deliveries/$id', params: { id } as never }
                : { ...LIST, search: LIST.search as never },
            );
          }}
        />
      </FormStatusProvider>
    </RecordView>
  );
}
