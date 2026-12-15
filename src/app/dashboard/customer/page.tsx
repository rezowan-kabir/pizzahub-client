import Link from "next/link";
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  ClipboardListIcon,
  Clock3Icon,
  PackageIcon,
  XCircleIcon,
} from "lucide-react";
import { requireSession } from "@/lib/session";
import { fetchCustomerOrders } from "@/lib/dashboard";
import { formatBdt, formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/dashboard/order-status-badge";
import { StatCard } from "@/components/dashboard/stat-card";
import { DashboardError } from "@/components/dashboard/error-panel";

// Session cookie read per request — this route renders on every request.
export const instant = false;

export const metadata = {
  title: "Overview · Customer dashboard",
};

/**
 * Customer overview: the four order counters (straight from the API's
 * global meta, so they never disagree with the list page) plus a preview of
 * the most recent orders.
 */
export default async function CustomerOverviewPage() {
  const { user } = await requireSession("customer");

  let data: Awaited<ReturnType<typeof fetchCustomerOrders>>;
  try {
    data = await fetchCustomerOrders(undefined, 5);
  } catch (error) {
    return (
      <DashboardError
        message={error instanceof Error ? error.message : undefined}
        retryHref="/dashboard/customer"
      />
    );
  }

  const { orders, meta } = data;

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h2 className="font-heading text-2xl tracking-tight">
          Hi, {user.name.split(" ")[0]}
        </h2>
        <p className="text-muted-foreground">
          {meta.total === 0
            ? "You haven't placed an order yet — the wood-fired oven is waiting."
            : `${meta.total} order${meta.total === 1 ? "" : "s"} on your account.`}
        </p>
      </header>

      <section aria-label="Order metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total orders"
          value={meta.total}
          hint={`${meta.cancelled} cancelled`}
          icon={<PackageIcon className="size-3.5" />}
        />
        <StatCard
          label="Pending orders"
          value={meta.pending}
          hint={meta.pending > 0 ? "Waiting for the vendor" : "Nothing in flight"}
          icon={<Clock3Icon className="size-3.5" />}
        />
        <StatCard
          label="Accepted orders"
          value={meta.accepted}
          hint="On their way"
          icon={<CheckCircle2Icon className="size-3.5" />}
          accent
        />
        <StatCard
          label="Rejected orders"
          value={meta.rejected}
          hint="Declined by the vendor"
          icon={<XCircleIcon className="size-3.5" />}
        />
      </section>

      <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <header className="flex items-center justify-between gap-3 border-b bg-muted/40 px-4 py-3">
          <h3 className="flex items-center gap-2 font-heading text-base">
            <ClipboardListIcon className="size-4 text-muted-foreground" />
            Recent orders
          </h3>
          {meta.total > 0 ? (
            <Link
              href="/dashboard/customer/orders"
              className="flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
            >
              View all
              <ArrowRightIcon className="size-3" />
            </Link>
          ) : null}
        </header>

        {orders.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <PackageIcon className="mx-auto size-9 text-muted-foreground/60" />
            <p className="mt-3 text-sm font-medium">No orders yet</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
              Order a pizza from the menu and it will show up here with its
              delivery details and status.
            </p>
            <Button className="mt-4" render={<Link href="/menu" />}>
              Browse the menu
              <ArrowRightIcon />
            </Button>
          </div>
        ) : (
          <ul className="divide-y">
            {orders.map((order) => (
              <li
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    {order.itemName ?? "Menu item"}
                    <span className="text-muted-foreground">
                      {" "}
                      × {order.quantity}
                    </span>
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {order.deliveryDate
                      ? `Delivery ${formatDate(order.deliveryDate)}`
                      : "No delivery date"}{" "}
                    · {formatBdt(order.total)} · requested{" "}
                    {order.createdAt ? formatDate(order.createdAt) : "—"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <OrderStatusBadge status={order.status} />
                  <Link
                    href="/dashboard/customer/orders"
                    className="text-xs font-medium text-primary underline-offset-4 hover:underline"
                  >
                    Details
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
