import { useNavigate, useSearch } from '@tanstack/react-router';
import { RecordView, useRecordEditor } from '@/shared/layout/record-view';
import { FormStatusProvider } from '@/shared/ui/form-status';
import { OrderForm } from '../components/order-form';
import { newOrderSearchSchema } from '../search';

const LIST = { to: '/orders', search: { page: 1 } };

export function NewOrderPage() {
  const navigate = useNavigate();
  const search = newOrderSearchSchema.parse(useSearch({ strict: false }));
  const editor = useRecordEditor();

  return (
    <RecordView
      bare
      breadcrumb={[{ label: 'Pedidos y ventas', ...LIST }, { label: 'Nuevo' }]}
      title="Nuevo pedido"
      subtitle="Se crea como borrador; el stock se descuenta al confirmarlo."
    >
      {editor.guard}
      <FormStatusProvider {...editor.status}>
        <OrderForm
          defaultCustomerId={search.customerId}
          onCancel={() =>
            void navigate({ ...LIST, search: LIST.search as never })
          }
          onDone={(id) => {
            editor.allowLeave();
            void navigate(
              id
                ? { to: '/orders/$id', params: { id } as never }
                : { ...LIST, search: LIST.search as never },
            );
          }}
        />
      </FormStatusProvider>
    </RecordView>
  );
}
