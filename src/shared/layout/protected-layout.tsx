import { useLocation, useNavigate } from '@tanstack/react-router';
import { Suspense, useEffect, useRef, type ReactNode } from 'react';
import { useSession } from '../auth/session-context';
import type { NavItem } from '../router/app-module';
import { Button } from '../ui/button';
import { AppShell } from './app-shell';

/** Guard of every private route: waits for the session, then shows the shell. */
export function ProtectedLayout({
  navItems,
  publicHome,
}: {
  navItems: readonly NavItem[];
  /** Shown instead of the sign-in redirect when a visitor opens `/`. */
  publicHome?: ReactNode;
}) {
  const session = useSession();
  const location = useLocation();
  const navigate = useNavigate();
  const redirected = useRef(false);
  const anonymous = session.status === 'anonymous';
  const showPublicHome =
    anonymous && publicHome !== undefined && location.pathname === '/';

  // Redirect exactly once: <Navigate> re-fired on every render while the
  // router was still resolving the new location, freezing the tab.
  useEffect(() => {
    if (anonymous && !showPublicHome && !redirected.current) {
      redirected.current = true;
      void navigate({
        to: '/sign-in',
        search: { redirect: location.href } as never,
        replace: true,
      });
    }
  }, [anonymous, showPublicHome, location.href, navigate]);

  if (showPublicHome) {
    return <Suspense fallback={null}>{publicHome}</Suspense>;
  }

  if (session.status === 'error') {
    return (
      <div role="alert" className="p-6">
        <p>No se pudo cargar tu sesión.</p>
        <Button onClick={session.retry}>Reintentar</Button>
      </div>
    );
  }
  if (session.status !== 'authenticated') {
    return (
      <p role="status" className="p-6 text-sm text-muted-foreground">
        Cargando…
      </p>
    );
  }
  return <AppShell navItems={navItems} />;
}
