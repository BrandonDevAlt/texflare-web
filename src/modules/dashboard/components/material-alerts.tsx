import { Link } from '@tanstack/react-router';
import { motion } from 'motion/react';
import { TriangleAlert } from 'lucide-react';
import type { MaterialAlert } from '@/shared/api/entities';
import { cn } from '@/shared/lib/cn';
import { materialUnitLabels } from '@/shared/lib/labels';
import { Badge } from '@/shared/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Progress } from '@/shared/ui/progress';

function percent(item: MaterialAlert): number {
  return item.minStock > 0
    ? Math.round((item.quantity / item.minStock) * 100)
    : 0;
}

export function MaterialAlerts({ items }: { items: readonly MaterialAlert[] }) {
  const listed = [...items].sort((a, b) => percent(a) - percent(b)).slice(0, 4);
  const critical = items.filter(
    (item) => item.level === 'out' || percent(item) < 20,
  ).length;

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle>Alertas de materia prima</CardTitle>
        {critical > 0 ? (
          <Badge tone="danger">
            <TriangleAlert aria-hidden="true" className="size-3" />
            {critical} crítico(s)
          </Badge>
        ) : null}
      </CardHeader>
      <CardContent className="flex-1">
        {listed.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Todo el material está sobre el mínimo.
          </p>
        ) : (
          <ul className="flex flex-col gap-4">
            {listed.map((item) => {
              const pct = percent(item);
              const isCritical = pct < 20;
              return (
                <motion.li
                  key={`${item.materialId}-${item.branchId}`}
                  layout
                  className="flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between">
                    <Link
                      to="/materials/$id"
                      params={{ id: item.materialId }}
                      className="text-sm font-semibold hover:underline"
                    >
                      {item.name}
                    </Link>
                    <span className="text-xs text-muted-foreground">
                      {item.branchName}
                    </span>
                  </div>
                  <Progress
                    value={Math.min(pct, 100)}
                    aria-label={`Stock de ${item.name}`}
                    className="h-2"
                    indicatorClassName={isCritical ? 'bg-danger' : 'bg-warning'}
                  />
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground tabular-nums">
                      {item.quantity} {materialUnitLabels[item.unit]} de{' '}
                      {item.minStock} mínimo
                    </span>
                    <span
                      className={cn(
                        'font-bold tabular-nums',
                        isCritical
                          ? 'text-danger-soft-fg'
                          : 'text-warning-soft-fg',
                      )}
                    >
                      {pct}%
                    </span>
                  </div>
                </motion.li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
