import type { NavItem } from '../router/app-module';
import {
  activeChild,
  findNavTrail,
  groupNavItems,
  isItemActive,
} from './nav-groups';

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

describe('nav children', () => {
  const production: NavItem = {
    to: '/production-orders',
    label: 'Producción',
    order: 250,
    group: 'production',
    children: [
      { to: '/production-orders', label: 'Órdenes' },
      { to: '/recipes', label: 'Recetas' },
    ],
  };

  it('keeps the item active on its sub-screens and names the current one', () => {
    expect(isItemActive(production, '/recipes/abc')).toBe(true);
    expect(activeChild(production, '/recipes/abc')?.label).toBe('Recetas');
    expect(activeChild(production, '/production-orders/x')?.label).toBe(
      'Órdenes',
    );
    expect(isItemActive(production, '/orders')).toBe(false);
  });

  it('builds the trail group › item › sub-screen', () => {
    const trail = findNavTrail([production], '/recipes');
    expect(trail?.group).toBe('Producción');
    expect(trail?.item.label).toBe('Producción');
    expect(trail?.child?.label).toBe('Recetas');
  });
});
