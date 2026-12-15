import type { ReactNode } from 'react';
import { describeError } from '../api/error-message';
import { Alert } from './alert';
import { EmptyArt } from './empty-art';
import { Skeleton } from './skeleton';

interface ListStateProps {
  isPending: boolean;
  error: unknown;
  /** True when the request worked but there is nothing to show. */
  isEmpty: boolean;
  emptyText: string;
  children: ReactNode;
}

/** Placeholder rows for a list that is loading. */
export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div
      role="status"
      aria-label="Cargando"
      className="flex flex-col gap-2 rounded-lg border bg-card p-4"
    >
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="h-10 w-full" />
      ))}
    </div>
  );
}

/** Loading, error and empty states shared by every list. */
export function ListState({
  isPending,
  error,
  isEmpty,
  emptyText,
  children,
}: ListStateProps) {
  if (error) {
    return <Alert tone="error">{describeError(error)}</Alert>;
  }
  if (isPending) {
    return <ListSkeleton />;
  }
  if (isEmpty) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-input bg-card px-6 py-12 text-center">
        <EmptyArt className="w-28 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">{emptyText}</p>
      </div>
    );
  }
  return <>{children}</>;
}
