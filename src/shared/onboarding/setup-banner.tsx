import { Link } from '@tanstack/react-router';
import { ArrowRight, Rocket, X } from 'lucide-react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Progress } from '../ui/progress';
import { useSetupProgress } from './use-setup-progress';

/** Home banner that nudges new businesses through the getting-started guide. */
export function SetupBanner() {
  const progress = useSetupProgress();
  if (
    progress.isLoading ||
    progress.dismissed ||
    progress.complete ||
    progress.total === 0
  ) {
    return null;
  }
  const percent = Math.round((progress.doneCount / progress.total) * 100);

  return (
    <Card className="flex flex-wrap items-center gap-4 border-flare/40 bg-warning-soft/40 p-5">
      <span
        aria-hidden="true"
        className="grid size-11 shrink-0 place-items-center rounded-lg bg-flare text-flare-foreground"
      >
        <Rocket className="size-5" />
      </span>
      <div className="flex min-w-60 flex-1 flex-col gap-2">
        <p className="font-display text-base font-bold">
          Configura tu negocio paso a paso
        </p>
        <p className="text-sm text-muted-foreground">
          {progress.next
            ? `Siguiente: ${progress.next.title}.`
            : 'Revisa los pasos que quedan.'}
        </p>
        <div className="flex items-center gap-3">
          <Progress
            value={percent}
            aria-label="Progreso de la guía de inicio"
            className="max-w-xs"
          />
          <span className="text-xs font-semibold tabular-nums">
            {progress.doneCount} de {progress.total}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="flare" asChild>
          <Link to="/getting-started">
            Continuar
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Ocultar la guía de inicio"
          onClick={progress.dismiss}
        >
          <X aria-hidden="true" />
        </Button>
      </div>
    </Card>
  );
}
