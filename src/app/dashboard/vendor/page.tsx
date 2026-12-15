import Link from "next/link";
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  ClipboardListIcon,
  Clock3Icon,
  CreditCardIcon,
  PackageIcon,
  PizzaIcon,
  PlusCircleIcon,
} from "lucide-react";
import { requireSession } from "@/lib/session";
import {
  fetchSubscription,
  fetchVendorMenu,
  fetchVendorOrders,
} from "@/lib/dashboard";
import { formatBdt, formatDate, formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/stat-card";
import { DashboardError } from "@/components/dashboard/error-panel";

// Session cookie read per request — this route renders on every request.
export const instant = false;

export const metadata = {
  title: "Overview · Vendor dashboard",
};

const STATUS_BADGE: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  pending: "outline",
  accepted: "default",
  rejected: "destructive",
};

/** Server-rendered overview: five metrics, plan usage and the live queue. */
export default async function VendorOverviewPage() {
  const { user } = await requireSession("vendor");

  let data: Awaited<ReturnType<typeof loadOverview>>;
  try {
    data = await loadOverview();
  } catch (error) {
    return (
      <div className="space-y-6">
        <PageIntro name={user.name} />
        <DashboardError
          message={
            error instanceof Error
              ? error.message
              : "The dashboard API did not respond."
          }
          retryHref="/dashboard/vendor"
        />
      </div>
    );
  }

  const { menu, orders, subscription } = data;
  const recent = orders.orders.slice(0, 5);
  const plan = subscription.subscription;

  return (
    <div className="space-y-6">
      <PageIntro name={user.name} />

      <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label="Total menu items"
          value={menu.meta.total}
          hint={`${menu.meta.pending} awaiting approval`}
          icon={<PizzaIcon className="size-3.5" />}
        />
        <StatCard
          label="Active menu items"
          value={menu.meta.active}
          hint={
            menu.meta.activeLimit === null
              ? "Unlimited on Premium"
              : `${menu.meta.active} of ${menu.meta.activeLimit} allowed on Free`
          }
          icon={<PackageIcon className="size-3.5" />}
        />
        <StatCard
          label="Pending orders"
          value={orders.meta.pending}
          hint={orders.meta.pending > 0 ? "Waiting for your decision" : "Queue is clear"}
          icon={<Clock3Icon className="size-3.5" />}
        />
        <StatCard
          label="Accepted orders"
          value={orders.meta.accepted}
          hint={`${orders.meta.rejected} rejected`}
          icon={<CheckCircle2Icon className="size-3.5" />}
        />
        <StatCard
          label="Current plan"
          value={
            <span className="flex items-center gap-2">
              {plan.plan === "premium" ? "Premium" : "Free"}
              <Badge variant={plan.plan === "premium" ? "default" : "secondary"}>
                {plan.status === "expired" ? "expired" : plan.status}
              </Badge>
            </span>
          }
          hint={
            plan.expiresAt
              ? `Renews ${formatDate(plan.expiresAt)}`
              : `${menu.meta.activeCount} active items in use`
          }
          icon={<CreditCardIcon className="size-3.5" />}
          accent={plan.plan === "premium"}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
          <header className="flex items-center justify-between gap-3 border-b bg-muted/40 px-4 py-3">
            <h2 className="font-heading text-base">Recent orders</h2>
            <Button
              variant="ghost"
              size="sm"
              render={<Link href="/dashboard/vendor/orders" />}
            >
              View all
              <ArrowRightIcon />
            </Button>
          </header>

          {recent.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <ClipboardListIcon className="mx-auto size-8 text-muted-foreground/60" />
              <p className="mt-3 text-sm font-medium">No orders yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Orders placed on your approved items will show up here.
              </p>
            </div>
          ) : (
            <ul className="divide-y">
              {recent.map((order) => (
                <li
                  key={order.id}
                  className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {order.itemName ?? "Menu item"}
                      <span className="text-muted-foreground">
                        {" "}
                        × {order.quantity}
                      </span>
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {order.placedBy.name ?? "Customer"} ·{" "}
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <p className="text-sm font-medium tabular-nums">
                    {formatBdt(order.total)}
                  </p>
                  <Badge variant={STATUS_BADGE[order.status] ?? "secondary"}>
                    {order.status}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-6">
          <section className="rounded-xl border bg-card p-4 shadow-sm">
            <h2 className="font-heading text-base">Plan usage</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {plan.activeLimit === null
                ? "Premium: every item you switch on stays live."
                : `Free plan allows ${plan.activeLimit} active items.`}
            </p>

            <div className="mt-4 flex items-baseline justify-between text-sm">
              <span className="font-medium tabular-nums">
                {plan.activeCount}
                {plan.activeLimit === null ? "" : ` / ${plan.activeLimit}`}
              </span>
              <span className="text-muted-foreground">active</span>
            </div>
            {plan.activeLimit !== null ? (
              <div
                role="progressbar"
                aria-valuenow={plan.activeCount}
                aria-valuemin={0}
                aria-valuemax={plan.activeLimit}
                aria-label="Active menu items used"
                className="mt-2 h-2 overflow-hidden rounded-full bg-secondary"
              >
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round((plan.activeCount / plan.activeLimit) * 100)
                    )}%`,
                  }}
                />
              </div>
            ) : null}

            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                render={<Link href="/dashboard/vendor/menu/add" />}
              >
                <PlusCircleIcon />
                Add item
              </Button>
              <Button
                variant="ghost"
                size="sm"
                render={<Link href="/dashboard/vendor/subscription" />}
              >
                {plan.plan === "premium" ? "Manage plan" : "Upgrade"}
                <ArrowRightIcon />
              </Button>
            </div>
          </section>

          <section className="rounded-xl border bg-card p-4 shadow-sm">
            <h2 className="font-heading text-base">Approval queue</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Pending review</span>
                <span className="font-medium tabular-nums">{menu.meta.pending}</span>
              </li>
              <li className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Approved</span>
                <span className="font-medium tabular-nums">{menu.meta.approved}</span>
              </li>
              <li className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Rejected</span>
                <span className="font-medium tabular-nums">{menu.meta.rejected}</span>
              </li>
              <li className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Switched off</span>
                <span className="font-medium tabular-nums">{menu.meta.inactive}</span>
              </li>
            </ul>
            <p className="mt-4 text-xs text-muted-foreground">
              Last order {orders.orders[0] ? formatDateTime(orders.orders[0].createdAt) : "—"}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

async function loadOverview() {
  const [menu, orders, subscription] = await Promise.all([
    fetchVendorMenu(),
    fetchVendorOrders(),
    fetchSubscription(),
  ]);
  return { menu, orders, subscription };
}

function PageIntro({ name }: { name: string }) {
  return (
    <header className="space-y-1">
      <p className="text-sm font-medium uppercase tracking-[0.1em] text-muted-foreground">
        Vendor dashboard
      </p>
      <h1 className="font-heading text-3xl tracking-tight">
        Hi, {name.split(" ")[0]}
      </h1>
      <p className="text-muted-foreground">
        Your menu, incoming orders and subscription in one place.
      </p>
    </header>
  );
}
