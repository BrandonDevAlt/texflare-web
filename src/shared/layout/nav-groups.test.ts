import type { NavItem } from '../router/app-module';
import { findNavTrail, groupNavItems } from './nav-groups';

const items: NavItem[] = [
  { to: '/', label: 'Inicio', order: 0 },
  { to: '/orders', label: 'Pedidos', order: 410, group: 'sales' },
  { to: '/customers', label: 'Clientes', order: 400, group: 'sales' },
  { to: '/branches', label: 'Sedes', order: 900, group: 'settings' },
];

describe('groupNavItems', () => {
  it('puts ungrouped first, keeps group order and drops empty groups', () => {
    const sections = groupNavItems(items);
    expect(sections.map((s) => s.group)).toEqual([
      undefined,
      'sales',
      'settings',
    ]);
    expect(sections[1]?.items.map((i) => i.to)).toEqual([
      '/orders',
      '/customers',
    ]);
  });
});

describe('findNavTrail', () => {
  it('matches nested paths by the longest prefix', () => {
    expect(findNavTrail(items, '/orders/abc')?.group).toBe('Ventas');
    expect(findNavTrail(items, '/orders/abc')?.item.to).toBe('/orders');
  });
  it('has no trail for unknown paths', () => {
    expect(findNavTrail(items, '/nope')).toBeUndefined();
  });
});
