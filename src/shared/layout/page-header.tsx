import { useEffect, type ReactNode } from 'react';
import { env } from '../config/env';

interface PageHeaderProps {
  title: string;
  description?: string;
  /** Small uppercase line above the title (date, branch...). */
  eyebrow?: string;
  /** Actions on the right: at most one primary call to action. */
  actions?: ReactNode;
}

/** The only `h1` of a page. */
export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
}: PageHeaderProps) {
  // Each screen names itself in the tab and for screen readers.
  useEffect(() => {
    document.title = `${title} · ${env.VITE_APP_NAME}`;
  }, [title]);
  return (
    <header className="stitch-b flex flex-wrap items-end justify-between gap-4 pb-5">
      <div className="flex flex-col gap-1">
        {eyebrow ? (
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-display text-3xl font-bold tracking-tight text-balance">
          {title}
        </h1>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex items-center gap-3">{actions}</div>
      ) : null}
    </header>
  );
}
