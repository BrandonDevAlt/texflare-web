import { Navigate, useSearch } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { safeRedirect } from '@/shared/auth/redirect';
import { useSession } from '@/shared/auth/session-context';
import { env } from '@/shared/config/env';

interface AuthLayoutProps {
  title: string;
  children: ReactNode;
  /** Sign-in and sign-up send a signed-in user to the app. Token pages do not. */
  redirectIfSignedIn?: boolean;
}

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
    <main className="grid min-h-screen place-items-center bg-background p-4">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <p className="flex items-center gap-3 font-display text-xl font-extrabold">
          <span
            aria-hidden="true"
            className="grid size-9 place-items-center rounded-lg bg-sidebar text-lg text-sidebar-accent-foreground"
          >
            T
          </span>
          {env.VITE_APP_NAME}
        </p>
        <div className="flex flex-col gap-5 rounded-xl border bg-card p-6 [&_a]:text-sm [&_a]:font-medium [&_a]:text-primary [&_a]:underline-offset-4 hover:[&_a]:underline">
          <h1 className="font-display text-2xl font-extrabold tracking-tight">
            {title}
          </h1>
          {children}
        </div>
      </div>
    </main>
  );
}
