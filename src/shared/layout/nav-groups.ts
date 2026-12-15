import type { NavChild, NavGroup, NavItem } from '../router/app-module';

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

export function matchesPath(pathname: string, to: string): boolean {
  return to === '/'
    ? pathname === '/'
    : pathname === to || pathname.startsWith(`${to}/`);
}

/** The sub-screen the user is on: the longest matching child path. */
export function activeChild(
  item: NavItem,
  pathname: string,
): NavChild | undefined {
  return [...(item.children ?? [])]
    .filter((child) => matchesPath(pathname, child.to))
    .sort((a, b) => b.to.length - a.to.length)[0];
}

/** An item is active on its own path or on any of its sub-screens. */
export function isItemActive(item: NavItem, pathname: string): boolean {
  return (
    matchesPath(pathname, item.to) || activeChild(item, pathname) !== undefined
  );
}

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

/** Where the user is: group › item › sub-screen, for the sidebar and the breadcrumb. */
export function findNavTrail(
  items: readonly NavItem[],
  pathname: string,
):
  | { group: string | undefined; item: NavItem; child: NavChild | undefined }
  | undefined {
  const score = (item: NavItem) =>
    Math.max(
      matchesPath(pathname, item.to) ? item.to.length : -1,
      activeChild(item, pathname)?.to.length ?? -1,
    );
  const item = items
    .filter((candidate) => isItemActive(candidate, pathname))
    .sort((a, b) => score(b) - score(a))[0];
  return item
    ? {
        group: item.group ? navGroupLabels[item.group] : undefined,
        item,
        child: activeChild(item, pathname),
      }
    : undefined;
}
