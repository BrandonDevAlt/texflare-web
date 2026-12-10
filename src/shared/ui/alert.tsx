import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

interface AlertProps {
  tone: 'error' | 'success' | 'info';
  children: ReactNode;
  className?: string;
}

/** Errors are announced right away (`alert`); the rest politely (`status`). */
export function Alert({ tone, children, className }: AlertProps) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('rounded border px-3 py-2 text-sm', className)}
      data-tone={tone}
    >
      {children}
    </div>
  );
}
