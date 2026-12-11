import { Link, useNavigate } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/shared/layout/page-header';
import { ProductionForm } from '../components/production-form';

export function NewProductionPage() {
  const navigate = useNavigate();
  const back = () =>
    void navigate({ to: '/production-orders', search: { page: 1 } as never });
  return (
    <section className="flex max-w-4xl flex-col gap-6">
      <Link
        to="/production-orders"
        search={{ page: 1 } as never}
        className="flex items-center gap-1 text-sm text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Producción
      </Link>
      <PageHeader
        title="Nueva orden de producción"
        description="Se crea planificada; la materia prima se consume al iniciarla."
      />
      <ProductionForm
        onCancel={back}
        onDone={(id) =>
          void navigate(
            id
              ? { to: '/production-orders/$id', params: { id } as never }
              : { to: '/production-orders', search: { page: 1 } as never },
          )
        }
      />
    </section>
  );
}
