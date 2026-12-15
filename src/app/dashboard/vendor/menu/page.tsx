import Link from "next/link";
import Image from "next/image";
import { PlusCircleIcon, PizzaIcon } from "lucide-react";
import { requireSession } from "@/lib/session";
import { fetchVendorMenu } from "@/lib/dashboard";
import { formatBdt, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MenuRowControls } from "@/components/dashboard/menu-row-controls";
import { DashboardError } from "@/components/dashboard/error-panel";
import type { MenuApprovalStatus } from "@/types/dashboard";

// Session cookie read per request — this route renders on every request.
export const instant = false;

export const metadata = {
  title: "My Menu · Vendor dashboard",
};

const FILTERS: { value: "" | MenuApprovalStatus; label: string }[] = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const STATUS_BADGE: Record<
  MenuApprovalStatus,
  { variant: "default" | "secondary" | "destructive" | "outline"; label: string }
> = {
  pending: { variant: "outline", label: "Pending review" },
  approved: { variant: "default", label: "Approved" },
  rejected: { variant: "destructive", label: "Rejected" },
};

export default async function VendorMenuPage({
  searchParams,
}: PageProps<"/dashboard/vendor/menu">) {
  await requireSession("vendor");
  const params = await searchParams;
  const requested = typeof params.status === "string" ? params.status : "";
  const status = FILTERS.some((f) => f.value === requested)
    ? (requested as "" | MenuApprovalStatus)
    : "";

  let menu: Awaited<ReturnType<typeof fetchVendorMenu>>;
  try {
    menu = await fetchVendorMenu(status || undefined);
  } catch (error) {
    return (
      <div className="space-y-6">
        <MenuPageIntro />
        <DashboardError
          message={error instanceof Error ? error.message : undefined}
          retryHref="/dashboard/vendor/menu"
        />
      </div>
    );
  }

  const { items, meta } = menu;
  const counts: Record<string, number> = {
    "": meta.total,
    pending: meta.pending,
    approved: meta.approved,
    rejected: meta.rejected,
  };

  return (
    <div className="space-y-6">
      <MenuPageIntro />

      {meta.plan === "free" && !meta.canCreate ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm">
          <span className="font-medium">Free plan limit reached</span>
          <span className="text-muted-foreground">
            You have {meta.activeCount} of {meta.activeLimit} allowed active
            items. Switch one off, or upgrade for unlimited items.
          </span>
          <Button
            variant="outline"
            size="sm"
            className="ml-auto"
            render={<Link href="/dashboard/vendor/subscription" />}
          >
            View plans
          </Button>
        </div>
      ) : null}

      <nav
        aria-label="Filter menu by approval status"
        className="flex flex-wrap gap-2"
      >
        {FILTERS.map((filter) => {
          const isActive = filter.value === status;
          const href =
            filter.value === ""
              ? "/dashboard/vendor/menu"
              : `/dashboard/vendor/menu?status=${filter.value}`;
          return (
            <Link
              key={filter.value || "all"}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={
                isActive
                  ? "rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground"
                  : "rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted"
              }
            >
              {filter.label}
              <span className="ml-1.5 tabular-nums opacity-80">
                {counts[filter.value] ?? 0}
              </span>
            </Link>
          );
        })}
      </nav>

      {items.length === 0 ? (
        <div className="rounded-xl border bg-card px-6 py-14 text-center shadow-sm">
          <PizzaIcon className="mx-auto size-9 text-muted-foreground/60" />
          <h2 className="mt-4 font-heading text-lg">
            {status ? "Nothing in this filter" : "Your menu is empty"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {status
              ? "No items match the selected approval status yet."
              : "Add your first pizza — it starts as pending until an admin approves it."}
          </p>
          <Button className="mt-5" render={<Link href="/dashboard/vendor/menu/add" />}>
            <PlusCircleIcon />
            Add menu item
          </Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-4 py-3 font-medium">Item</th>
                  <th scope="col" className="px-4 py-3 font-medium">Price</th>
                  <th scope="col" className="px-4 py-3 font-medium">Location</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                  <th scope="col" className="px-4 py-3 font-medium">Updated</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {items.map((item) => (
                  <tr key={item.id} className="align-middle">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="relative block size-11 shrink-0 overflow-hidden rounded-md bg-secondary">
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          ) : (
                            <span className="flex size-full items-center justify-center text-muted-foreground">
                              <PizzaIcon className="size-4" />
                            </span>
                          )}
                        </span>
                        <span className="min-w-0">
                          <Link
                            href={`/dashboard/vendor/menu/${item.id}`}
                            className="block truncate font-medium hover:underline"
                          >
                            {item.name}
                          </Link>
                          <span className="block truncate text-xs text-muted-foreground">
                            {item.category}
                            {!item.isActive && " · switched off"}
                          </span>
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium tabular-nums">
                      {formatBdt(item.price)}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {item.location}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={STATUS_BADGE[item.status].variant}>
                        {STATUS_BADGE[item.status].label}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {formatDate(item.updatedAt ?? item.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <MenuRowControls item={item} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function MenuPageIntro() {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-1">
        <p className="text-sm font-medium uppercase tracking-[0.1em] text-muted-foreground">
          Vendor dashboard
        </p>
        <h1 className="font-heading text-3xl tracking-tight">My Menu</h1>
        <p className="text-muted-foreground">
          Everything you sell — images, prices, approval status and
          availability.
        </p>
      </div>
      <Button render={<Link href="/dashboard/vendor/menu/add" />}>
        <PlusCircleIcon />
        Add item
      </Button>
    </header>
  );
}
