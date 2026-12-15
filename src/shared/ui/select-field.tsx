import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type Ref,
} from 'react';
import { cn } from '../lib/cn';
import { useIsRequired } from '../forms/required-fields';
import { Label } from './label';
import { REQUIRED_MARK } from './required-mark';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './select';

interface SelectFieldProps extends Omit<ComponentProps<'select'>, 'children'> {
  label: string;
  error?: string | undefined;
  options: readonly { value: string; label: string }[];
  /** Text of the empty option. Omit it when a value is always required. */
  placeholder?: string;
}

/** Radix does not accept an empty `value` on an item, so "no selection" uses this key. */
const EMPTY = '__empty__';

function assignRef<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === 'function') {
    ref(node);
  } else if (ref) {
    ref.current = node;
  }
}

/**
 * Labelled shadcn `Select`.
 *
 * A visually hidden native `<select>` stays the source of truth, so the field
 * keeps working with `react-hook-form`'s `register()` (ref + `onChange(event)`)
 * and with plain `value`/`onChange`. The Radix control only renders it.
 */
export function SelectField({
  label,
  error,
  options,
  placeholder,
  className,
  ref,
  value,
  defaultValue,
  onChange,
  disabled,
  required,
  ...props
}: SelectFieldProps) {
  const id = useId();
  const isRequired = useIsRequired(props.name, required);
  const errorId = `${id}-error`;
  const native = useRef<HTMLSelectElement | null>(null);
  const [shown, setShown] = useState(String(value ?? defaultValue ?? ''));

  const setRef = useCallback(
    (node: HTMLSelectElement | null) => {
      native.current = node;
      assignRef(ref, node);
    },
    [ref],
  );

  // `register()` and `reset()` write to the native element without events, so
  // re-read it after every render and mirror it in the visible control.
  // oxlint-disable-next-line react-hooks/exhaustive-deps, react/set-state-in-effect -- guarded by the equality check, so it settles in one pass
  useEffect(() => {
    const current = native.current?.value ?? '';
    setShown((previous) => (previous === current ? previous : current));
  });

  function choose(next: string) {
    const element = native.current;
    if (!element) {
      return;
    }
    element.value = next === EMPTY ? '' : next;
    setShown(element.value);
    element.dispatchEvent(new Event('change', { bubbles: true }));
  }

  return (
    <div className="flex flex-col gap-1.5">
      <Label
        htmlFor={id}
        className={cn('text-sm font-medium', isRequired && REQUIRED_MARK)}
      >
        {label}
      </Label>
      <Select
        value={shown === '' ? EMPTY : shown}
        onValueChange={choose}
        {...(disabled !== undefined ? { disabled } : {})}
      >
        <SelectTrigger
          id={id}
          aria-invalid={error ? true : undefined}
          aria-required={isRequired ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            'h-11 w-full rounded-md bg-card px-3 data-[size=default]:h-11',
            className,
          )}
        >
          <SelectValue placeholder={placeholder ?? ''} />
        </SelectTrigger>
        <SelectContent>
          {placeholder !== undefined ? (
            <SelectItem value={EMPTY}>{placeholder}</SelectItem>
          ) : null}
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <select
        {...props}
        ref={setRef}
        tabIndex={-1}
        aria-hidden="true"
        disabled={disabled}
        className="sr-only"
        {...(value !== undefined ? { value } : {})}
        {...(defaultValue !== undefined ? { defaultValue } : {})}
        onChange={onChange ?? (() => undefined)}
      >
        <option value="" />
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? (
        <p id={errorId} role="alert" className="text-sm text-danger-soft-fg">
          {error}
        </p>
      ) : null}
    </div>
  );
}
