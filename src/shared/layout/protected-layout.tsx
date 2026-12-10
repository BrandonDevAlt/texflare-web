import { Navigate, useLocation } from '@tanstack/react-router';
import { useSession } from '../auth/session-context';
import type { NavItem } from '../router/app-module';
import { Button } from '../ui/button';
import { AppShell } from './app-shell';

/** Guard of every private route: waits for the session, then shows the shell. */
export function ProtectedLayout({
  navItems,
}: {
  navItems: readonly NavItem[];
}) {
  const session = useSession();
  const location = useLocation();

  if (session.status === 'loading') {
    return <p role="status">Cargando…</p>;
  }
  if (session.status === 'error') {
    return (
      <div role="alert" className="p-6">
        <p>No se pudo cargar tu sesión.</p>
        <Button onClick={session.retry}>Reintentar</Button>
      </div>
    );
  }
  if (session.status === 'anonymous') {
    return <Navigate to="/sign-in" search={{ redirect: location.href }} />;
  }
  return <AppShell navItems={navItems} />;
}
