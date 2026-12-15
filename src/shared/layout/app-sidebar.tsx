import { Link, useRouterState } from '@tanstack/react-router';
import { ChevronDown, Circle } from 'lucide-react';
import { Collapsible } from 'radix-ui';
import { useState } from 'react';
import { motion } from 'motion/react';
import type { NavItem } from '../router/app-module';
import { activeChild, groupNavItems, isItemActive } from './nav-groups';
import { env } from '../config/env';
import { LogoMark } from '../ui/logo-mark';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from '../ui/sidebar';

export function AppSidebar({ items }: { items: readonly NavItem[] }) {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const { setOpenMobile, state, isMobile } = useSidebar();
  const [closed, setClosed] = useState<ReadonlySet<string>>(new Set());
  const isRail = state === 'collapsed' && !isMobile;
  const sections = groupNavItems(items);

  function toggle(key: string) {
    setClosed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  return (
    <Sidebar collapsible="icon" className="print:hidden">
      <SidebarHeader className="h-16 justify-center px-3">
        <div className="flex items-center gap-3 px-1">
          <LogoMark className="text-flare-foreground" />
          <span className="font-display text-xl font-extrabold text-sidebar-accent-foreground group-data-[collapsible=icon]:hidden">
            {env.VITE_APP_NAME}
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label="Navegación principal" className="flex flex-col gap-1">
          {sections.map((section, index) => {
            const key = section.group ?? 'home';
            const open = isRail || !closed.has(key);
            const sectionActive = section.items.some((item) =>
              isItemActive(item, pathname),
            );
            return (
              <SidebarGroup key={key} className="py-1">
                {index > 0 ? (
                  <SidebarSeparator className="mx-0 mb-2 hidden group-data-[collapsible=icon]:block" />
                ) : null}
                <Collapsible.Root open={open}>
                  {section.label ? (
                    <SidebarGroupLabel asChild>
                      <Collapsible.Trigger
                        onClick={() => toggle(key)}
                        className="w-full cursor-pointer justify-between text-[11px] font-semibold tracking-wider text-sidebar-foreground/70 uppercase hover:text-sidebar-accent-foreground"
                      >
                        <span className="flex items-center gap-2">
                          {sectionActive ? (
                            <span
                              aria-hidden="true"
                              className="size-1.5 rounded-full bg-sidebar-primary"
                            />
                          ) : null}
                          {section.label}
                          {sectionActive ? (
                            <span className="sr-only">(sección actual)</span>
                          ) : null}
                        </span>
                        <ChevronDown
                          aria-hidden="true"
                          className={`size-3.5 transition-transform ${open ? '' : '-rotate-90'}`}
                        />
                      </Collapsible.Trigger>
                    </SidebarGroupLabel>
                  ) : null}
                  <Collapsible.Content>
                    <SidebarGroupContent>
                      <SidebarMenu>
                        {section.items.map((item) => {
                          const Icon = item.icon ?? Circle;
                          const active = isItemActive(item, pathname);
                          const current = activeChild(item, pathname);
                          return (
                            <SidebarMenuItem key={item.to}>
                              <SidebarMenuButton
                                asChild
                                isActive={active}
                                tooltip={item.label}
                                className="relative h-10 rounded-md px-3 text-sm font-medium"
                              >
                                <Link
                                  to={item.to}
                                  onClick={() => setOpenMobile(false)}
                                >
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
                                    className={
                                      active ? 'text-sidebar-primary' : ''
                                    }
                                  />
                                  <span>{item.label}</span>
                                </Link>
                              </SidebarMenuButton>
                              {active && item.children && !isRail ? (
                                <ul
                                  aria-label={`${item.label}: secciones`}
                                  className="mt-1 mb-1 ml-5 flex flex-col gap-0.5 border-l border-sidebar-border pl-3"
                                >
                                  {item.children.map((child) => {
                                    const here = child.to === current?.to;
                                    return (
                                      <li key={child.to}>
                                        <Link
                                          to={child.to}
                                          aria-current={
                                            here ? 'page' : undefined
                                          }
                                          onClick={() => setOpenMobile(false)}
                                          className={`block rounded-md px-2 py-1.5 text-[13px] ${
                                            here
                                              ? 'bg-sidebar-accent font-semibold text-sidebar-accent-foreground'
                                              : 'text-sidebar-foreground/80 hover:text-sidebar-accent-foreground'
                                          }`}
                                        >
                                          {child.label}
                                        </Link>
                                      </li>
                                    );
                                  })}
                                </ul>
                              ) : null}
                            </SidebarMenuItem>
                          );
                        })}
                      </SidebarMenu>
                    </SidebarGroupContent>
                  </Collapsible.Content>
                </Collapsible.Root>
              </SidebarGroup>
            );
          })}
        </nav>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
