"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardListIcon,
  CreditCardIcon,
  LayoutDashboardIcon,
  PizzaIcon,
  PlusCircleIcon,
  SettingsIcon,
  StoreIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  SidebarProvider,
} from "@/components/ui/sidebar";

// ---------------------------------------------------------------------------
// Vendor dashboard shell: a responsive ShadCN sidebar (off-canvas sheet on
// mobile, collapsible rail on desktop) plus the content inset.
//
// The shell itself is fully static — no session, no fetch — so it can be
// part of the prerendered layout. Session-dependent UI is passed in as the
// `header` slot and wrapped in <Suspense> by the layout (Cache Components
// requirement: runtime data access in a layout needs its own boundary).
// ---------------------------------------------------------------------------

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard/vendor", label: "Overview", icon: LayoutDashboardIcon },
  { href: "/dashboard/vendor/menu", label: "My Menu", icon: PizzaIcon },
  { href: "/dashboard/vendor/menu/add", label: "Add Item", icon: PlusCircleIcon },
  { href: "/dashboard/vendor/orders", label: "Orders", icon: ClipboardListIcon },
  {
    href: "/dashboard/vendor/subscription",
    label: "Subscription",
    icon: CreditCardIcon,
  },
  { href: "/dashboard/vendor/settings", label: "Settings", icon: SettingsIcon },
];

/**
 * The most specific nav entry that matches the current path — so
 * `/dashboard/vendor/menu/add` highlights "Add Item" rather than "My Menu",
 * and only the overview route highlights "Overview".
 */
function activeHrefFor(pathname: string): string {
  const matches = NAV_ITEMS.map((item) => item.href).filter(
    (href) => pathname === href || pathname.startsWith(`${href}/`)
  );
  if (matches.length === 0) return "";
  return matches.reduce((best, href) => (href.length > best.length ? href : best));
}

function VendorNav() {
  const pathname = usePathname();
  const active = activeHrefFor(pathname);

  return (
    <SidebarMenu>
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              isActive={active === item.href}
              tooltip={item.label}
              render={
                <Link
                  href={item.href}
                  aria-current={active === item.href ? "page" : undefined}
                />
              }
            >
              <Icon />
              <span>{item.label}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}

function VendorSidebar() {
  return (
    <Sidebar variant="inset" collapsible="offcanvas">
      <SidebarHeader>
        <Link
          href="/"
          className="flex items-center gap-2 rounded-md px-2 py-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <PizzaIcon className="size-4" />
          </span>
          <span className="font-heading text-base leading-none tracking-tight">
            PizzaHub
          </span>
        </Link>
        <p className="px-2 text-xs text-sidebar-foreground/70">Vendor console</p>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Manage</SidebarGroupLabel>
          <SidebarGroupContent>
            <VendorNav />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarSeparator />
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="View storefront"
              render={<Link href="/menu" />}
            >
              <StoreIcon />
              <span>View storefront</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}

export interface VendorShellProps {
  /** Server-rendered identity block (layout wraps it in <Suspense>). */
  header: React.ReactNode;
  children: React.ReactNode;
}

export function VendorShell({ header, children }: VendorShellProps) {
  return (
    <SidebarProvider>
      <VendorSidebar />
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b bg-background/95 px-3 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:px-4">
          <SidebarTrigger className="shrink-0" />
          <div className="min-w-0 flex-1">{header}</div>
        </header>
        <div className="flex-1 px-3 py-5 sm:px-4 md:px-6 md:py-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}

/** Small helper reused by the header for the plan chip. */
export function PlanBadge({ plan }: { plan: string }) {
  const premium = plan === "premium";
  return (
    <Badge
      variant={premium ? "default" : "secondary"}
      className="uppercase tracking-wide"
    >
      {premium ? "Premium" : "Free"}
    </Badge>
  );
}
