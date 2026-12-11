import { useId, type ComponentProps } from 'react';
import { cn } from '../lib/cn';
import { Input } from './input';
import { Label } from './label';

interface TextFieldProps extends ComponentProps<'input'> {
  label: string;
  error?: string | undefined;
}

/** Labelled shadcn `Input` with an accessible error message. 44 px tall. */
export function TextField({
  label,
  error,
  className,
  ...props
}: TextFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className="text-sm font-medium">
        {label}
      </Label>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn('h-11 rounded-[10px] bg-card px-3', className)}
        {...props}
      />
      {error ? (
        <p id={errorId} role="alert" className="text-sm text-danger-soft-fg">
          {error}
        </p>
      ) : null}
    </div>
  );
}
