"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboardIcon,
  PizzaIcon,
  SettingsIcon,
  StoreIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Sub-navigation for the customer dashboard. Horizontal pill tabs that wrap
// on small screens; the active tab follows the pathname exactly so
// /dashboard/customer/orders never highlights the overview tab.
// ---------------------------------------------------------------------------

const ITEMS = [
  { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboardIcon },
  { href: "/dashboard/customer/orders", label: "My Orders", icon: PizzaIcon },
  {
    href: "/dashboard/customer/settings",
    label: "Settings",
    icon: SettingsIcon,
  },
] as const;

export function CustomerNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Customer dashboard"
      className="flex flex-wrap items-center gap-2 border-b pb-4"
    >
      {ITEMS.map((item) => {
        const isActive =
          item.href === "/dashboard/customer"
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="size-3.5" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}

      <Link
        href="/menu"
        className="ml-auto flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <StoreIcon className="size-3.5" aria-hidden="true" />
        Browse menu
      </Link>
    </nav>
  );
}
