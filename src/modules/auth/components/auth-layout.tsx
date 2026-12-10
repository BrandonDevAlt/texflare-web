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
    <main className="mx-auto flex max-w-sm flex-col gap-4 p-6">
      <p className="text-sm">{env.VITE_APP_NAME}</p>
      <h1 className="text-xl font-semibold">{title}</h1>
      {children}
    </main>
  );
}
