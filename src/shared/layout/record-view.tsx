import { Link, useBlocker } from '@tanstack/react-router';
import {
  ChevronRight,
  Loader2,
  Save,
  Undo2,
  type LucideIcon,
} from 'lucide-react';
import { Tabs } from 'radix-ui';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { env } from '../config/env';
import { cn } from '../lib/cn';
import { Button } from '../ui/button';
import { ConfirmDialog } from '../ui/confirm-dialog';

export interface Crumb {
  label: string;
  to?: string;
  search?: Record<string, unknown>;
}

/**
 * State of an editable record page: whether the form has unsaved changes,
 * whether it is saving, and a guard that asks before leaving with changes.
 * `discard()` remounts the form (use `resetKey` as its `key`).
 */
export function useRecordEditor() {
  const [dirty, setDirty] = useState(false);
  const [pending, setPending] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const bypass = useRef(false);
  const blocker = useBlocker({
    shouldBlockFn: () => dirty && !bypass.current,
    enableBeforeUnload: () => dirty && !bypass.current,
    withResolver: true,
  });

  const guard = (
    <ConfirmDialog
      open={blocker.status === 'blocked'}
      title="Hay cambios sin guardar"
      description="Si sales ahora se perderán. ¿Quieres descartarlos?"
      confirmLabel="Descartar y salir"
      onCancel={() => blocker.reset?.()}
      onConfirm={() => blocker.proceed?.()}
    />
  );

  return {
    dirty,
    pending,
    resetKey,
    status: { onDirty: setDirty, onPending: setPending },
    /** Call right before navigating away after a successful save. */
    allowLeave: () => {
      bypass.current = true;
    },
    discard: () => setResetKey((key) => key + 1),
    guard,
  };
}

interface RecordViewProps {
  breadcrumb: readonly Crumb[];
  title: string;
  subtitle?: string | undefined;
  /** Next to the title (a status badge). */
  badge?: ReactNode;
  /** Left of the control bar: save/discard and the record's actions. */
  controls?: ReactNode;
  /** Right of the control bar: the lifecycle (`Statusbar`). */
  statusbar?: ReactNode;
  /** Counters that jump to related records (`SmartButton`). */
  smartButtons?: ReactNode;
  /** No outer sheet: for forms that bring their own cards (order, production). */
  bare?: boolean;
  children: ReactNode;
}

/**
 * Odoo-style record page: breadcrumb, a sticky control bar, smart buttons,
 * then the sheet with the form and the related records in tabs.
 */
export function RecordView({
  breadcrumb,
  title,
  subtitle,
  badge,
  controls,
  statusbar,
  smartButtons,
  bare = false,
  children,
}: RecordViewProps) {
  useEffect(() => {
    document.title = `${title} · ${env.VITE_APP_NAME}`;
  }, [title]);

  return (
    <article className="flex flex-col gap-5">
      <nav aria-label="Ruta" className="print:hidden">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
          {breadcrumb.map((crumb, index) => {
            const last = index === breadcrumb.length - 1;
            return (
              <li
                key={`${crumb.label}-${index}`}
                className="flex items-center gap-1.5"
              >
                {crumb.to && !last ? (
                  <Link
                    to={crumb.to}
                    search={(crumb.search ?? {}) as never}
                    className="font-medium text-primary hover:underline"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span
                    aria-current={last ? 'page' : undefined}
                    className={last ? 'font-semibold text-foreground' : ''}
                  >
                    {crumb.label}
                  </span>
                )}
                {last ? null : (
                  <ChevronRight aria-hidden="true" className="size-3.5" />
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      {controls || statusbar ? (
        <div className="sticky top-16 z-10 -mx-4 flex flex-wrap items-center justify-between gap-3 border-b bg-background/95 px-4 py-2.5 backdrop-blur-sm lg:-mx-7 lg:px-7 print:hidden">
          <div className="flex flex-wrap items-center gap-2">{controls}</div>
          {statusbar}
        </div>
      ) : null}

      <div className="flex flex-col gap-4">
        {smartButtons ? (
          <div className="flex flex-wrap justify-end gap-2">{smartButtons}</div>
        ) : null}
        <div className={bare ? '' : 'rounded-lg border bg-card p-6 lg:p-8'}>
          <header className="mb-6 flex flex-col gap-1 border-b border-dashed pb-5">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-3xl font-bold tracking-tight text-balance">
                {title}
              </h1>
              {badge}
            </div>
            {subtitle ? (
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            ) : null}
          </header>
          {children}
        </div>
      </div>
    </article>
  );
}

interface RecordFormActionsProps {
  /** `id` of the `<form>` the Save button submits. */
  formId: string;
  dirty: boolean;
  pending: boolean;
  /** Label for the primary button. */
  saveLabel?: string;
  onDiscard: () => void;
  /** Creating: there is nothing to discard, "Cancelar" leaves. */
  cancelTo?: { to: string; search?: Record<string, unknown> };
}

/** Save / discard with an unsaved-changes indicator, like Odoo's form view. */
export function RecordFormActions({
  formId,
  dirty,
  pending,
  saveLabel = 'Guardar',
  onDiscard,
  cancelTo,
}: RecordFormActionsProps) {
  return (
    <>
      <Button
        type="submit"
        form={formId}
        variant="flare"
        disabled={pending || (!dirty && !cancelTo)}
      >
        {pending ? (
          <Loader2 aria-hidden="true" className="animate-spin" />
        ) : (
          <Save aria-hidden="true" />
        )}
        {saveLabel}
      </Button>
      {cancelTo ? (
        <Button variant="outline" asChild>
          <Link to={cancelTo.to} search={(cancelTo.search ?? {}) as never}>
            Cancelar
          </Link>
        </Button>
      ) : (
        <Button
          variant="outline"
          disabled={!dirty || pending}
          onClick={onDiscard}
        >
          <Undo2 aria-hidden="true" />
          Descartar
        </Button>
      )}
      {dirty ? (
        <span
          role="status"
          className="flex items-center gap-1.5 text-xs font-medium text-warning-soft-fg"
        >
          <span aria-hidden="true" className="size-2 rounded-full bg-warning" />
          Cambios sin guardar
        </span>
      ) : null}
    </>
  );
}

/** Counter button that jumps to related records. */
export function SmartButton({
  icon: Icon,
  count,
  label,
  onClick,
  to,
  search,
  params,
}: {
  icon: LucideIcon;
  count: number | string;
  label: string;
  onClick?: () => void;
  to?: string;
  search?: Record<string, unknown>;
  params?: Record<string, string>;
}) {
  const body = (
    <>
      <Icon aria-hidden="true" className="size-5 text-primary" />
      <span className="flex flex-col text-left leading-tight">
        <span className="font-display text-lg font-bold tabular-nums">
          {count}
        </span>
        <span className="text-xs text-muted-foreground">{label}</span>
      </span>
    </>
  );
  const className =
    'ink-hover flex min-w-32 items-center gap-3 rounded-md border bg-card px-4 py-2';
  return to ? (
    <Link
      to={to}
      search={(search ?? {}) as never}
      params={(params ?? {}) as never}
      className={className}
    >
      {body}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={className}>
      {body}
    </button>
  );
}

/** Lifecycle of the record, current step highlighted (Odoo's statusbar). */
export function Statusbar({
  steps,
  current,
}: {
  steps: readonly { value: string; label: string }[];
  current: string;
}) {
  const index = steps.findIndex((step) => step.value === current);
  return (
    <ol
      aria-label="Estado"
      className="flex flex-wrap items-center overflow-hidden rounded-md border text-xs font-semibold"
    >
      {steps.map((step, position) => (
        <li
          key={step.value}
          aria-current={position === index ? 'step' : undefined}
          className={cn(
            'px-3 py-1.5',
            position < index && 'bg-muted text-muted-foreground',
            position === index && 'bg-primary text-primary-foreground',
            position > index && 'text-muted-foreground',
            position > 0 && 'border-l',
          )}
        >
          {step.label}
        </li>
      ))}
    </ol>
  );
}

export interface RecordTab {
  id: string;
  label: string;
  count?: number;
  content: ReactNode;
}

/** The notebook: related records in tabs, controlled so a smart button can open one. */
export function RecordTabs({
  tabs,
  value,
  onValueChange,
}: {
  tabs: readonly RecordTab[];
  value: string;
  onValueChange: (id: string) => void;
}) {
  return (
    <Tabs.Root value={value} onValueChange={onValueChange} className="mt-8">
      <Tabs.List aria-label="Relacionados" className="flex gap-1 border-b">
        {tabs.map((tab) => (
          <Tabs.Trigger
            key={tab.id}
            value={tab.id}
            className="-mb-px flex items-center gap-2 border-b-2 border-transparent px-4 py-2.5 text-sm font-semibold text-muted-foreground hover:text-foreground data-[state=active]:border-flare data-[state=active]:text-foreground"
          >
            {tab.label}
            {tab.count !== undefined ? (
              <span className="rounded-full bg-muted px-2 text-xs tabular-nums">
                {tab.count}
              </span>
            ) : null}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {tabs.map((tab) => (
        <Tabs.Content key={tab.id} value={tab.id} className="pt-5">
          {tab.content}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
