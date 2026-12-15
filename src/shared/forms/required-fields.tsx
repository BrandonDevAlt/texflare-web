import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { z } from 'zod';

const RequiredContext = createContext<ReadonlySet<string>>(new Set());

/**
 * Names of the fields a form cannot submit empty. A field is required when
 * both `undefined` and `''` fail its schema, so the asterisk always matches
 * what validation really does (no second list to keep in sync).
 */
export function requiredFieldNames(schema: z.ZodType): ReadonlySet<string> {
  const shape: unknown = (schema as { shape?: unknown }).shape;
  if (typeof shape !== 'object' || shape === null) {
    return new Set();
  }
  const names = new Set<string>();
  for (const [name, field] of Object.entries(shape)) {
    const candidate = field as z.ZodType;
    if (
      !candidate.safeParse(undefined).success &&
      !candidate.safeParse('').success
    ) {
      names.add(name);
    }
  }
  return names;
}

/**
 * Wrap a `<form>`: its `TextField`, `TextAreaField` and `SelectField` children
 * show the required mark and `aria-required` from the schema, and a legend
 * explains the asterisk once.
 */
export function RequiredFields({
  schema,
  children,
}: {
  schema: z.ZodType;
  children: ReactNode;
}) {
  const names = useMemo(() => requiredFieldNames(schema), [schema]);
  return (
    <RequiredContext.Provider value={names}>
      {names.size > 0 ? (
        <p className="mb-3 text-xs text-muted-foreground">
          <span aria-hidden="true" className="font-bold text-danger-soft-fg">
            *
          </span>{' '}
          Campo obligatorio
        </p>
      ) : null}
      {children}
    </RequiredContext.Provider>
  );
}

/** Whether `name` is required, unless the field overrides it with `required`. */
export function useIsRequired(
  name: string | undefined,
  override?: boolean,
): boolean {
  const names = useContext(RequiredContext);
  return override ?? (name !== undefined && names.has(name));
}
