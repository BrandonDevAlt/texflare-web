import type { SessionUser } from '../auth/session.schema';
import type { NavItem } from '../router/app-module';
import { visibleNavItems } from './app-shell';

const items: NavItem[] = [
  { to: '/finance', label: 'Gastos', order: 30, roles: ['admin'] },
  { to: '/orders', label: 'Pedidos', order: 20, roles: ['admin', 'sales'] },
  { to: '/', label: 'Inicio', order: 0 },
];

function user(roles: SessionUser['roles']): SessionUser {
  return {
    id: 'u1',
    email: 'a@b.co',
    emailVerified: true,
    isSuperadmin: false,
    memberships: [],
    activeTenantId: 't1',
    roles,
  };
}

describe('visibleNavItems', () => {
  it('filters by role and sorts by order', () => {
    expect(visibleNavItems(items, user(['sales'])).map((i) => i.to)).toEqual([
      '/',
      '/orders',
    ]);
  });

  it('shows everything to the owner', () => {
    expect(visibleNavItems(items, user(['owner'])).map((i) => i.to)).toEqual([
      '/',
      '/orders',
      '/finance',
    ]);
  });

  it('shows only the role-free items to a delivery user', () => {
    expect(visibleNavItems(items, user(['delivery'])).map((i) => i.to)).toEqual(
      ['/'],
    );
  });

  it('shows superadmin-only items just to the superadmin', () => {
    const platform: NavItem[] = [
      {
        to: '/admin/tenants',
        label: 'Negocios',
        order: 990,
        superadminOnly: true,
      },
    ];
    expect(visibleNavItems(platform, user(['owner']))).toEqual([]);
    expect(
      visibleNavItems(platform, { ...user([]), isSuperadmin: true }).map(
        (i) => i.to,
      ),
    ).toEqual(['/admin/tenants']);
  });
});
