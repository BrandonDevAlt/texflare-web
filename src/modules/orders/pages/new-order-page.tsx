import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/shared/layout/page-header';
import { OrderForm } from '../components/order-form';
import { newOrderSearchSchema } from '../search';

export function NewOrderPage() {
  const navigate = useNavigate();
  const search = newOrderSearchSchema.parse(useSearch({ strict: false }));

  return (
    <section className="flex max-w-4xl flex-col gap-6">
      <Link
        to="/orders"
        search={{ page: 1 } as never}
        className="flex items-center gap-1 text-sm text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Pedidos
      </Link>
      <PageHeader
        title="Nuevo pedido"
        description="Se crea como borrador; el stock se descuenta al confirmarlo."
      />
      <OrderForm
        defaultCustomerId={search.customerId}
        onCancel={() =>
          void navigate({ to: '/orders', search: { page: 1 } as never })
        }
        onDone={(id) =>
          void navigate(
            id
              ? { to: '/orders/$id', params: { id } as never }
              : { to: '/orders', search: { page: 1 } as never },
          )
        }
      />
    </section>
  );
}
