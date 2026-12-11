import { Link, useRouterState } from '@tanstack/react-router';
import { Circle } from 'lucide-react';
import { motion } from 'motion/react';
import type { NavItem } from '../router/app-module';
import { env } from '../config/env';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '../ui/sidebar';

function isActive(pathname: string, to: string): boolean {
  return to === '/'
    ? pathname === '/'
    : pathname === to || pathname.startsWith(`${to}/`);
}

export function AppSidebar({ items }: { items: readonly NavItem[] }) {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar collapsible="icon" className="print:hidden">
      <SidebarHeader className="h-16 justify-center px-3">
        <div className="flex items-center gap-3 px-1">
          <motion.span
            aria-hidden="true"
            whileHover={{ rotate: -8, scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            className="grid size-8 shrink-0 place-items-center rounded-lg bg-white font-display text-lg font-extrabold text-sidebar"
          >
            T
          </motion.span>
          <span className="font-display text-xl font-extrabold text-sidebar-accent-foreground group-data-[collapsible=icon]:hidden">
            {env.VITE_APP_NAME}
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <nav aria-label="Navegación principal">
              <SidebarMenu>
                {items.map((item) => {
                  const Icon = item.icon ?? Circle;
                  const active = isActive(pathname, item.to);
                  return (
                    <SidebarMenuItem key={item.to}>
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                        tooltip={item.label}
                        className="relative h-11 rounded-[10px] px-3 text-sm font-medium"
                      >
                        <Link to={item.to} onClick={() => setOpenMobile(false)}>
                          {active ? (
                            <motion.span
                              layoutId="nav-active"
                              aria-hidden="true"
                              className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-sidebar-primary"
                              transition={{
                                type: 'spring',
                                stiffness: 500,
                                damping: 36,
                              }}
                            />
                          ) : null}
                          <Icon
                            aria-hidden="true"
                            className={active ? 'text-sidebar-primary' : ''}
                          />
                          <span>{item.label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
