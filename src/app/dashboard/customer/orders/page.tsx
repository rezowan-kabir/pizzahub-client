import Link from "next/link";
import {
  ArrowRightIcon,
  ClipboardListIcon,
  PackageIcon,
} from "lucide-react";
import { requireSession } from "@/lib/session";
import { fetchCustomerOrders } from "@/lib/dashboard";
import { Button } from "@/components/ui/button";
import { CustomerOrderCard } from "@/components/dashboard/customer-order-card";
import { DashboardError } from "@/components/dashboard/error-panel";

// Session cookie read per request — this route renders on every request.
export const instant = false;

export const metadata = {
  title: "My Orders · Customer dashboard",
};

const FILTERS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
] as const;

type OrderFilter = (typeof FILTERS)[number]["value"];

/**
 * "My Orders": only the caller's own orders (the API scopes every query by
 * `placedBy.id`), with per-status filters whose counts come from the same
 * global meta as the overview page.
 */
export default async function CustomerOrdersPage({
  searchParams,
}: PageProps<"/dashboard/customer/orders">) {
  await requireSession("customer");
  const params = await searchParams;
  const requested = typeof params.status === "string" ? params.status : "";
  const status = FILTERS.some((f) => f.value === requested)
    ? (requested as OrderFilter)
    : "";

  let data: Awaited<ReturnType<typeof fetchCustomerOrders>>;
  try {
    data = await fetchCustomerOrders(status || undefined);
  } catch (error) {
    return (
      <DashboardError
        message={error instanceof Error ? error.message : undefined}
        retryHref="/dashboard/customer/orders"
      />
    );
  }

  const { orders, meta } = data;
  const counts: Record<OrderFilter, number> = {
    "": meta.total,
    pending: meta.pending,
    accepted: meta.accepted,
    rejected: meta.rejected,
    cancelled: meta.cancelled,
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h2 className="font-heading text-2xl tracking-tight">My Orders</h2>
        <p className="text-muted-foreground">
          Every order you&apos;ve placed, its delivery details and where it
          stands. Pending orders can be cancelled until the vendor decides.
        </p>
      </header>

      <nav aria-label="Filter orders by status" className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const isActive = filter.value === status;
          const href =
            filter.value === ""
              ? "/dashboard/customer/orders"
              : `/dashboard/customer/orders?status=${filter.value}`;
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
                {counts[filter.value]}
              </span>
            </Link>
          );
        })}
      </nav>

      {orders.length === 0 ? (
        <div className="rounded-xl border bg-card px-6 py-14 text-center shadow-sm">
          <ClipboardListIcon className="mx-auto size-9 text-muted-foreground/60" />
          <h3 className="mt-4 font-heading text-lg">
            {status ? `No ${status} orders` : "No orders yet"}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {status
              ? "Nothing matches this filter right now."
              : "Order a pizza from the menu and it will appear here with its delivery details."}
          </p>
          <Button className="mt-4" render={<Link href="/menu" />}>
            <PackageIcon />
            Browse the menu
            <ArrowRightIcon />
          </Button>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => (
            <CustomerOrderCard key={order.id} order={order} />
          ))}
        </ul>
      )}

      {meta.pages > 1 ? (
        <p className="text-center text-xs text-muted-foreground">
          Page {meta.page} of {meta.pages} · showing{" "}
          {orders.length} of {meta.filteredTotal}{" "}
          {status ? `${status} ` : ""}
          order{meta.filteredTotal === 1 ? "" : "s"}
        </p>
      ) : null}
    </div>
  );
}
