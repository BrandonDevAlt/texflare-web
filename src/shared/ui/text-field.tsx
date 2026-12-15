import { useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { useIsRequired } from '../forms/required-fields';
import { Input } from './input';
import { Label } from './label';
import { REQUIRED_MARK } from './required-mark';

interface TextFieldProps extends ComponentProps<'input'> {
  label: string;
  error?: string | undefined;
  /** Help text under the field, linked with `aria-describedby`. */
  hint?: string;
  /** Control placed inside the right edge of the input (e.g. a show/hide button). */
  trailing?: ReactNode;
}

/** Labelled shadcn `Input` with an accessible error message. 44 px tall. */
export function TextField({
  label,
  error,
  hint,
  trailing,
  className,
  required,
  ...props
}: TextFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const isRequired = useIsRequired(props.name, required);
  const describedBy =
    [hint ? hintId : undefined, error ? errorId : undefined]
      .filter(Boolean)
      .join(' ') || undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <Label
        htmlFor={id}
        className={cn('text-sm font-medium', isRequired && REQUIRED_MARK)}
      >
        {label}
      </Label>
      <div className="relative">
        <Input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-required={isRequired ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'h-11 rounded-md bg-card px-3',
            trailing && 'pr-12',
            className,
          )}
          {...props}
        />
        {trailing ? (
          <div className="absolute inset-y-0 right-0 flex items-center pr-1">
            {trailing}
          </div>
        ) : null}
      </div>
      {hint ? (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-sm text-danger-soft-fg">
          {error}
        </p>
      ) : null}
    </div>
  );
}
