import Link from "next/link";
import {
  CheckCircle2Icon,
  ClipboardListIcon,
  Clock3Icon,
  MapPinIcon,
  MessageSquareTextIcon,
  TruckIcon,
  XCircleIcon,
} from "lucide-react";
import { requireSession } from "@/lib/session";
import { fetchVendorOrders } from "@/lib/dashboard";
import { formatBdt, formatDate, formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { OrderRowControls } from "@/components/dashboard/order-row-controls";
import { StatCard } from "@/components/dashboard/stat-card";
import { DashboardError } from "@/components/dashboard/error-panel";

// Session cookie read per request — this route renders on every request.
export const instant = false;

export const metadata = {
  title: "Customer orders · Vendor dashboard",
};

const FILTERS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
] as const;

type OrderFilter = (typeof FILTERS)[number]["value"];

const STATUS_BADGE: Record<
  string,
  { variant: "default" | "secondary" | "destructive" | "outline"; label: string }
> = {
  pending: { variant: "outline", label: "Pending" },
  accepted: { variant: "default", label: "Accepted" },
  rejected: { variant: "destructive", label: "Rejected" },
  cancelled: { variant: "secondary", label: "Cancelled" },
};

/**
 * The vendor's order queue: customer + item details, delivery information,
 * and one-shot Accept/Reject. Only `pending` rows expose the controls — the
 * API enforces the same rule (409 on anything already decided).
 */
export default async function VendorOrdersPage({
  searchParams,
}: PageProps<"/dashboard/vendor/orders">) {
  await requireSession("vendor");
  const params = await searchParams;
  const requested = typeof params.status === "string" ? params.status : "";
  const status = FILTERS.some((f) => f.value === requested)
    ? (requested as OrderFilter)
    : "";

  let data: Awaited<ReturnType<typeof fetchVendorOrders>>;
  try {
    data = await fetchVendorOrders(status || undefined);
  } catch (error) {
    return (
      <div className="space-y-6">
        <OrdersPageIntro />
        <DashboardError
          message={error instanceof Error ? error.message : undefined}
          retryHref="/dashboard/vendor/orders"
        />
      </div>
    );
  }

  const { orders, meta } = data;
  const counts: Record<OrderFilter, number> = {
    "": meta.total,
    pending: meta.pending,
    accepted: meta.accepted,
    rejected: meta.rejected,
  };

  return (
    <div className="space-y-6">
      <OrdersPageIntro />

      <section aria-label="Order metrics" className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Pending orders"
          value={meta.pending}
          hint={meta.pending > 0 ? "Waiting for your decision" : "Queue is clear"}
          icon={<Clock3Icon className="size-3.5" />}
        />
        <StatCard
          label="Accepted orders"
          value={meta.accepted}
          hint="In fulfilment"
          icon={<CheckCircle2Icon className="size-3.5" />}
        />
        <StatCard
          label="Rejected orders"
          value={meta.rejected}
          hint={`${meta.total} orders in total`}
          icon={<XCircleIcon className="size-3.5" />}
        />
      </section>

      <nav
        aria-label="Filter orders by status"
        className="flex flex-wrap gap-2"
      >
        {FILTERS.map((filter) => {
          const isActive = filter.value === status;
          const href =
            filter.value === ""
              ? "/dashboard/vendor/orders"
              : `/dashboard/vendor/orders?status=${filter.value}`;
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
          <h2 className="mt-4 font-heading text-lg">
            {status ? `No ${status} orders` : "No orders yet"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {status
              ? "Nothing matches this filter right now."
              : "Customers' orders on your approved items land here."}
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => (
            <li
              key={order.id}
              className="overflow-hidden rounded-xl border bg-card shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b bg-muted/40 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {order.itemName ?? "Menu item"}
                    <span className="text-muted-foreground">
                      {" "}
                      × {order.quantity}
                    </span>
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    Order {order.id.slice(-8)} ·{" "}
                    {formatDateTime(order.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium tabular-nums">
                    {formatBdt(order.total)}
                  </p>
                  <Badge variant={STATUS_BADGE[order.status]?.variant ?? "secondary"}>
                    {STATUS_BADGE[order.status]?.label ?? order.status}
                  </Badge>
                </div>
              </div>

              <div className="grid gap-4 px-4 py-4 md:grid-cols-2 xl:grid-cols-3">
                <dl className="space-y-2 text-sm">
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Customer
                  </dt>
                  <dd>
                    <span className="font-medium">
                      {order.placedBy.name ?? "Unknown"}
                    </span>
                    <span className="block break-all text-xs text-muted-foreground">
                      {order.placedBy.email ?? "—"}
                      {order.placedBy.role
                        ? ` · ${order.placedBy.role}`
                        : ""}
                    </span>
                  </dd>
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Item details
                  </dt>
                  <dd className="text-muted-foreground">
                    {order.category ? `${order.category} · ` : ""}
                    {order.location ?? "—"}
                    <span className="block">
                      {formatBdt(order.unitPrice)} each ·{" "}
                      {formatBdt(order.total)} total
                    </span>
                  </dd>
                </dl>

                <dl className="space-y-2 text-sm">
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Delivery
                  </dt>
                  <dd className="flex items-start gap-2">
                    <TruckIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <span>
                      <span className="block font-medium">
                        {formatDate(order.deliveryDate)}
                      </span>
                      <span className="flex items-start gap-1.5 text-xs text-muted-foreground">
                        <MapPinIcon className="mt-0.5 size-3.5 shrink-0" />
                        {order.deliveryAddress ?? "No address provided"}
                      </span>
                    </span>
                  </dd>
                </dl>

                <dl className="space-y-2 text-sm">
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Additional message
                  </dt>
                  <dd className="flex items-start gap-2 text-muted-foreground">
                    <MessageSquareTextIcon className="mt-0.5 size-4 shrink-0" />
                    <span className="text-sm">
                      {order.message || "No message"}
                    </span>
                  </dd>
                  {order.decidedAt ? (
                    <dd className="text-xs text-muted-foreground">
                      Decided {formatDateTime(order.decidedAt)}
                    </dd>
                  ) : null}
                </dl>
              </div>

              <div className="border-t px-4 py-3">
                <OrderRowControls order={order} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function OrdersPageIntro() {
  return (
    <header className="space-y-1">
      <p className="text-sm font-medium uppercase tracking-[0.1em] text-muted-foreground">
        Vendor dashboard
      </p>
      <h1 className="font-heading text-3xl tracking-tight">Customer orders</h1>
      <p className="text-muted-foreground">
        Who ordered what, where to deliver it, and your accept / reject
        decision — each order can be decided exactly once.
      </p>
    </header>
  );
}
