import { useId, type ComponentProps } from 'react';
import { cn } from '../lib/cn';
import { useIsRequired } from '../forms/required-fields';
import { Label } from './label';
import { REQUIRED_MARK } from './required-mark';
import { Textarea } from './textarea';

interface TextAreaFieldProps extends ComponentProps<'textarea'> {
  label: string;
  error?: string | undefined;
}

export function TextAreaField({
  label,
  error,
  className,
  required,
  ...props
}: TextAreaFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const isRequired = useIsRequired(props.name, required);
  return (
    <div className="flex flex-col gap-1.5">
      <Label
        htmlFor={id}
        className={cn('text-sm font-medium', isRequired && REQUIRED_MARK)}
      >
        {label}
      </Label>
      <Textarea
        id={id}
        rows={3}
        aria-invalid={error ? true : undefined}
        aria-required={isRequired ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn('rounded-md bg-card px-3 py-2', className)}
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
