import type { AnyRoute } from '@tanstack/react-router';
import type { LucideIcon } from 'lucide-react';
import type { TenantRole } from '../auth/session.schema';

export type NavGroup =
  'sales' | 'production' | 'inventory' | 'finance' | 'settings';

/** A screen inside a nav item's area (e.g. Producción › Recetas). */
export interface NavChild {
  to: string;
  label: string;
}

export interface NavItem {
  to: string;
  label: string;
  order: number;
  /** Section of the sidebar. Omitted for the home item. */
  group?: NavGroup;
  icon?: LucideIcon;
  /** Sub-screens: the sidebar lists them under the item while the user is in its area. */
  children?: readonly NavChild[];
  /** Roles that see the item. Empty/undefined: any signed-in user. */
  roles?: readonly TenantRole[];
  /** Only platform superadmins see it (they operate the platform, not a business). */
  superadminOnly?: boolean;
}

/**
 * What a module exposes to the app. Modules never import each other: the
 * router (`src/router.tsx`) is the only place that joins them.
 */
export interface AppModule {
  name: string;
  createPublicRoutes?: (parent: AnyRoute) => AnyRoute[];
  createProtectedRoutes?: (parent: AnyRoute) => AnyRoute[];
  navItems?: readonly NavItem[];
}
