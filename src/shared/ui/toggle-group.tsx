import * as Primitive from '@radix-ui/react-toggle-group';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

export function ToggleGroup({
  className,
  ...props
}: ComponentProps<typeof Primitive.Root>) {
  return (
    <Primitive.Root
      className={cn('flex flex-wrap gap-2', className)}
      {...props}
    />
  );
}

/** Pill filter; the active one is solid primary. */
export function ToggleGroupItem({
  className,
  ...props
}: ComponentProps<typeof Primitive.Item>) {
  return (
    <Primitive.Item
      className={cn(
        'inline-flex h-9 items-center gap-2 rounded-full border bg-card px-3.5 text-[13px] font-semibold transition-colors hover:bg-accent data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground',
        className,
      )}
      {...props}
    />
  );
}
