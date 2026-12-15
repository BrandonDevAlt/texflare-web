import { Card, CardContent, CardHeader } from '@/shared/ui/card';
import { Skeleton } from '@/shared/ui/skeleton';

/** Placeholders with the same box as the real blocks, so loading does not shift the layout. */
export function PipelineSkeleton() {
  return (
    <Card role="status" aria-label="Cargando flujo de producción">
      <CardHeader>
        <Skeleton className="h-5 w-44" />
      </CardHeader>
      <CardContent>
        <div className="flex gap-1">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-3 w-full rounded-full" />
              <Skeleton className="h-7 w-10" />
              <Skeleton className="h-4 w-24" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/** A card with a title and `rows` list rows of `rowClassName` height. */
export function ListCardSkeleton({
  label,
  rows,
  rowClassName = 'h-10',
}: {
  label: string;
  rows: number;
  rowClassName?: string;
}) {
  return (
    <Card
      role="status"
      aria-label={`Cargando ${label}`}
      className="flex h-full flex-col"
    >
      <CardHeader>
        <Skeleton className="h-5 w-48" />
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        {Array.from({ length: rows }, (_, index) => (
          <Skeleton key={index} className={`w-full ${rowClassName}`} />
        ))}
      </CardContent>
    </Card>
  );
}

/** Same height as `SalesTrend` (chart area is `h-56`). */
export function ChartCardSkeleton({ label }: { label: string }) {
  return (
    <Card
      role="status"
      aria-label={`Cargando ${label}`}
      className="flex h-full flex-col"
    >
      <CardHeader>
        <Skeleton className="h-5 w-56" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-56 w-full" />
      </CardContent>
    </Card>
  );
}
