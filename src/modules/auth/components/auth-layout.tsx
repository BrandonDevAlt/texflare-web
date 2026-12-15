import { Navigate, useSearch } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { safeRedirect } from '@/shared/auth/redirect';
import { useSession } from '@/shared/auth/session-context';
import { env } from '@/shared/config/env';
import { LogoMark } from '@/shared/ui/logo-mark';

interface AuthLayoutProps {
  title: string;
  children: ReactNode;
  /** Sign-in and sign-up send a signed-in user to the app. Token pages do not. */
  redirectIfSignedIn?: boolean;
}

const steps = [
  'Materia prima',
  'Producción',
  'Inventario',
  'Pedido',
  'Entrega',
];

export function AuthLayout({
  title,
  children,
  redirectIfSignedIn = false,
}: AuthLayoutProps) {
  const session = useSession();
  const search: { redirect?: unknown } = useSearch({ strict: false });

  if (redirectIfSignedIn && session.status === 'authenticated') {
    return <Navigate to={safeRedirect(search.redirect)} />;
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside
        aria-label={env.VITE_APP_NAME}
        className="weave relative hidden flex-col justify-between bg-sidebar p-10 text-sidebar-foreground lg:flex"
      >
        <p className="flex items-center gap-3 font-display text-2xl font-bold text-sidebar-accent-foreground">
          <LogoMark className="size-9" />
          {env.VITE_APP_NAME}
        </p>
        <div className="flex flex-col gap-8">
          <p className="max-w-sm font-display text-4xl leading-[1.05] font-bold tracking-tight text-balance text-sidebar-accent-foreground">
            Del rollo de tela a la puerta del cliente.
          </p>
          <ol className="flex flex-col gap-2.5 text-sm">
            {steps.map((step, index) => (
              <li key={step} className="flex items-center gap-3">
                <span className="font-mono text-xs text-sidebar-primary">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="h-px w-8 bg-sidebar-border" />
                {step}
              </li>
            ))}
          </ol>
        </div>
        <p className="text-xs">Confección deportiva · control operativo</p>
      </aside>
      <main
        id="contenido"
        className="grid place-items-center bg-background p-5 sm:p-8"
      >
        <div className="flex w-full max-w-sm flex-col gap-6">
          <p className="flex items-center gap-3 font-display text-xl font-bold lg:hidden">
            <LogoMark />
            {env.VITE_APP_NAME}
          </p>
          <div className="flex flex-col gap-5 [&_a]:text-sm [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:no-underline">
            <h1 className="font-display text-3xl font-bold tracking-tight">
              {title}
            </h1>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
