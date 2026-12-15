import type { NavGroup, NavItem } from '../router/app-module';

export const navGroupLabels: Record<NavGroup, string> = {
  sales: 'Ventas',
  production: 'Producción',
  inventory: 'Inventario',
  finance: 'Finanzas',
  settings: 'Ajustes',
};

const groupOrder: readonly NavGroup[] = [
  'sales',
  'production',
  'inventory',
  'finance',
  'settings',
];

export interface NavSection {
  /** `undefined` for the ungrouped items (home). */
  group: NavGroup | undefined;
  label: string | undefined;
  items: NavItem[];
}

/** Splits visible items into sidebar sections; empty groups disappear. */
export function groupNavItems(items: readonly NavItem[]): NavSection[] {
  const sections: NavSection[] = [];
  const ungrouped = items.filter((item) => item.group === undefined);
  if (ungrouped.length > 0) {
    sections.push({ group: undefined, label: undefined, items: ungrouped });
  }
  for (const group of groupOrder) {
    const inGroup = items.filter((item) => item.group === group);
    if (inGroup.length > 0) {
      sections.push({ group, label: navGroupLabels[group], items: inGroup });
    }
  }
  return sections;
}

/** The label of the group an item belongs to, for the breadcrumb. */
export function findNavTrail(
  items: readonly NavItem[],
  pathname: string,
): { group: string | undefined; item: NavItem } | undefined {
  const matches = items.filter((item) =>
    item.to === '/'
      ? pathname === '/'
      : pathname === item.to || pathname.startsWith(`${item.to}/`),
  );
  const item = matches.sort((a, b) => b.to.length - a.to.length)[0];
  return item
    ? {
        group: item.group ? navGroupLabels[item.group] : undefined,
        item,
      }
    : undefined;
}
