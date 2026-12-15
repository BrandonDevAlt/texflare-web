import { Skeleton } from '@/shared/ui/skeleton';
import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheckBig,
  ExternalLink,
  Rocket,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { PageHeader } from '@/shared/layout/page-header';
import { cn } from '@/shared/lib/cn';
import { useSetupProgress } from '@/shared/onboarding/use-setup-progress';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { Progress } from '@/shared/ui/progress';

export function GettingStartedPage() {
  const progress = useSetupProgress();
  const [picked, setPicked] = useState<string | undefined>();
  const { steps } = progress;

  if (progress.isLoading) {
    return (
      <div
        role="status"
        aria-label="Cargando tu progreso"
        className="flex flex-col gap-4"
      >
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  const firstPending = steps.findIndex((step) => step.status === 'pending');
  const pickedIndex = steps.findIndex((step) => step.id === picked);
  const index = pickedIndex >= 0 ? pickedIndex : Math.max(firstPending, 0);
  const step = steps[index];
  const percent =
    progress.total === 0
      ? 0
      : Math.round((progress.doneCount / progress.total) * 100);

  if (!step) {
    return (
      <section className="flex flex-col gap-6">
        <PageHeader
          title="Guía de inicio"
          description="Tu rol no tiene pasos de configuración."
        />
      </section>
    );
  }

  const search = step.opensCreate ? { page: 1, new: '1' } : { page: 1 };

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Guía de inicio"
        title="Pon tu negocio en marcha"
        description="Sigue estos pasos en orden: al terminar tendrás materia prima, catálogo, producción y tu primer pedido."
        actions={
          progress.dismissed ? (
            <Button variant="outline" onClick={progress.restore}>
              Mostrar el aviso en Inicio
            </Button>
          ) : (
            <Button variant="outline" onClick={progress.dismiss}>
              Ocultar el aviso de Inicio
            </Button>
          )
        }
      />

      <Card className="flex flex-col gap-3 p-5">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold">
            {progress.complete
              ? '¡Listo! Completaste lo esencial'
              : `${progress.doneCount} de ${progress.total} pasos`}
          </span>
          <span className="tabular-nums text-muted-foreground">{percent}%</span>
        </div>
        <Progress value={percent} aria-label="Progreso de la guía de inicio" />
      </Card>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card className="p-2">
          <ol aria-label="Pasos" className="flex flex-col">
            {steps.map((item, position) => {
              const done = item.status === 'done';
              const current = position === index;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={current ? 'step' : undefined}
                    onClick={() => setPicked(item.id)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors hover:bg-accent',
                      current && 'bg-secondary text-secondary-foreground',
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'grid size-7 shrink-0 place-items-center rounded-full border text-xs font-bold',
                        done &&
                          'border-transparent bg-success text-primary-foreground',
                      )}
                    >
                      {done ? <Check className="size-4" /> : position + 1}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-semibold">
                        {item.title}
                      </span>
                      {item.optional ? (
                        <span className="text-xs text-muted-foreground">
                          Opcional
                        </span>
                      ) : null}
                    </span>
                    <span className="sr-only">
                      {done ? 'Completado' : 'Pendiente'}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </Card>

        <AnimatePresence mode="wait">
          <motion.div
            key={step.id}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.18 }}
          >
            <Card className="flex flex-col gap-5 p-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="info">
                  Paso {index + 1} de {steps.length}
                </Badge>
                {step.optional ? <Badge>Opcional</Badge> : null}
                {step.status === 'done' ? (
                  <Badge tone="success">
                    <CircleCheckBig aria-hidden="true" className="size-3" />
                    Completado
                  </Badge>
                ) : null}
              </div>
              <div className="flex flex-col gap-2">
                <h2 className="font-display text-2xl font-extrabold">
                  {step.title}
                </h2>
                <p className="text-muted-foreground">{step.why}</p>
              </div>
              <div>
                <h3 className="mb-2 text-sm font-semibold">Cómo hacerlo</h3>
                <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-sm">
                  {step.how.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ol>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="flare" asChild>
                  <Link to={step.to} search={search as never}>
                    {step.actionLabel}
                    <ExternalLink aria-hidden="true" />
                  </Link>
                </Button>
                {step.detect === 'manual' ? (
                  <Button
                    variant="outline"
                    onClick={() =>
                      progress.markManual(step.id, step.status !== 'done')
                    }
                  >
                    {step.status === 'done'
                      ? 'Marcar como pendiente'
                      : 'Ya lo hice'}
                  </Button>
                ) : null}
              </div>
              <p className="text-xs text-muted-foreground">
                {step.detect === 'manual'
                  ? 'Este paso lo marcas tú cuando termines.'
                  : 'Se marca solo cuando detectamos el registro. Al volver aquí verás el avance.'}
              </p>
              <div className="flex justify-between border-t pt-4">
                <Button
                  variant="ghost"
                  disabled={index === 0}
                  onClick={() => setPicked(steps[index - 1]?.id)}
                >
                  <ArrowLeft aria-hidden="true" />
                  Anterior
                </Button>
                {index < steps.length - 1 ? (
                  <Button
                    variant="outline"
                    onClick={() => setPicked(steps[index + 1]?.id)}
                  >
                    {step.optional && step.status !== 'done'
                      ? 'Omitir'
                      : 'Siguiente'}
                    <ArrowRight aria-hidden="true" />
                  </Button>
                ) : (
                  <Button variant="default" asChild>
                    <Link to="/">
                      <Rocket aria-hidden="true" />
                      Ir al inicio
                    </Link>
                  </Button>
                )}
              </div>
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
