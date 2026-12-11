import { Link, useNavigate } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/shared/layout/page-header';
import { VariantSelect } from '@/shared/pickers/pickers';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';

/** Picks the variant whose recipe (materials per unit) is edited. */
export function RecipesPage() {
  const navigate = useNavigate();
  const [variantId, setVariantId] = useState('');
  return (
    <section className="flex max-w-xl flex-col gap-6">
      <Link
        to="/production-orders"
        search={{ page: 1 } as never}
        className="flex items-center gap-1 text-sm text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Producción
      </Link>
      <PageHeader
        title="Recetas"
        description="Qué materia prima lleva cada unidad de una variante. Producción la usa para descontar el material."
      />
      <Card className="flex flex-col gap-4 p-6">
        <VariantSelect
          label="Variante"
          placeholder="Elige una variante"
          value={variantId}
          onChange={(event) => setVariantId(event.target.value)}
        />
        <div>
          <Button
            disabled={variantId === ''}
            onClick={() =>
              void navigate({
                to: '/recipes/$variantId',
                params: { variantId } as never,
              })
            }
          >
            Abrir receta
          </Button>
        </div>
      </Card>
    </section>
  );
}
