import { useSession } from '@/shared/auth/session-context';
import { roleLabels } from '@/shared/lib/labels';

export function HomePage() {
  const { user } = useSession();
  if (!user) {
    return null;
  }
  const tenant = user.memberships.find(
    (membership) => membership.tenantId === user.activeTenantId,
  );

  return (
    <section className="flex flex-col gap-2">
      <h1 className="text-xl font-semibold">Inicio</h1>
      <p>{tenant ? `Negocio: ${tenant.tenantName}` : 'Sin negocio activo'}</p>
      <p>
        Roles:{' '}
        {user.roles.length > 0
          ? user.roles.map((role) => roleLabels[role]).join(', ')
          : 'ninguno'}
      </p>
    </section>
  );
}
