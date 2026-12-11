import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/shared/layout/page-header';
import { DeliveryForm } from '../components/delivery-form';
import { newDeliverySearchSchema } from '../search';

export function NewDeliveryPage() {
  const navigate = useNavigate();
  const search = newDeliverySearchSchema.parse(useSearch({ strict: false }));
  const back = () =>
    void navigate({ to: '/deliveries', search: { page: 1 } as never });
  return (
    <section className="flex max-w-3xl flex-col gap-6">
      <Link
        to="/deliveries"
        search={{ page: 1 } as never}
        className="flex items-center gap-1 text-sm text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Entregas
      </Link>
      <PageHeader
        title="Nueva entrega"
        description="Una sola entrega activa por pedido."
      />
      <DeliveryForm
        defaultOrderId={search.orderId}
        onCancel={back}
        onDone={(id) =>
          void navigate(
            id
              ? { to: '/deliveries/$id', params: { id } as never }
              : { to: '/deliveries', search: { page: 1 } as never },
          )
        }
      />
    </section>
  );
}
