import { motion } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import type { OperationsReport } from '@/shared/api/entities';

const stages = [
  { key: 'planned', label: 'Planificadas', colorClass: 'bg-muted-foreground' },
  { key: 'in_progress', label: 'En producción', colorClass: 'bg-info' },
  { key: 'completed', label: 'Completadas', colorClass: 'bg-success' },
] as const;

export function ProductionPipeline({
  production,
}: {
  production: OperationsReport['production'];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Flujo de producción</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="flex gap-1">
          {stages.map((stage) => {
            const count = production[stage.key];
            return (
              <li
                key={stage.key}
                className="flex min-w-6 flex-col gap-2"
                style={{ flexGrow: Math.max(count, 1) }}
              >
                <motion.div
                  role="img"
                  aria-label={`${stage.label}: ${count} órdenes`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  style={{ originX: 0 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className={`h-3 rounded-full ${stage.colorClass}`}
                />
                <span className="font-display text-xl font-extrabold tabular-nums">
                  {count}
                </span>
                <span className="text-xs text-muted-foreground">
                  {stage.label}
                </span>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
