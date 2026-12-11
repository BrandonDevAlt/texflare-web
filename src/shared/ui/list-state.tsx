import { SearchX } from 'lucide-react';
import type { ReactNode } from 'react';
import { describeError } from '../api/error-message';
import { Alert } from './alert';

interface ListStateProps {
  isPending: boolean;
  error: unknown;
  /** True when the request worked but there is nothing to show. */
  isEmpty: boolean;
  emptyText: string;
  children: ReactNode;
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
    return (
      <p role="status" className="text-sm text-muted-foreground">
        Cargando…
      </p>
    );
  }
  if (isEmpty) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border bg-card px-6 py-12 text-center">
        <SearchX aria-hidden="true" className="size-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">{emptyText}</p>
      </div>
    );
  }
  return <>{children}</>;
}
