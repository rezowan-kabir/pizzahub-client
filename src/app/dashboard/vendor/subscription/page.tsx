import {
  CalendarClockIcon,
  CrownIcon,
  ReceiptTextIcon,
  SparklesIcon,
} from "lucide-react";
import { requireSession } from "@/lib/session";
import { fetchPayments, fetchSubscription } from "@/lib/dashboard";
import { formatBdt, formatDate, formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import {
  UpgradeButton,
  BenefitRow,
} from "@/components/dashboard/upgrade-button";
import { DashboardError } from "@/components/dashboard/error-panel";
import type { PlanDefinition, SubscriptionState } from "@/types/dashboard";

// Session cookie read per request — this route renders on every request.
export const instant = false;

export const metadata = {
  title: "Subscription · Vendor dashboard",
};

const STATUS_LABEL: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  active: { label: "Active", variant: "default" },
  free: { label: "Free plan", variant: "secondary" },
  expired: { label: "Expired", variant: "destructive" },
};

/**
 * Subscription page: current status, the Free vs Premium comparison, the
 * upgrade action, and the payment history recorded by the API.
 */
export default async function VendorSubscriptionPage() {
  await requireSession("vendor");

  let subscription: SubscriptionState;
  let payments: Awaited<ReturnType<typeof fetchPayments>>;
  try {
    [subscription, payments] = await Promise.all([
      fetchSubscription().then((r) => r.subscription),
      fetchPayments(),
    ]);
  } catch (error) {
    return (
      <div className="space-y-6">
        <SubscriptionPageIntro />
        <DashboardError
          message={error instanceof Error ? error.message : undefined}
          retryHref="/dashboard/vendor/subscription"
        />
      </div>
    );
  }

  const status = STATUS_LABEL[subscription.status] ?? STATUS_LABEL.free;

  return (
    <div className="space-y-6">
      <SubscriptionPageIntro />

      {/* ---- current status ---- */}
      <section className="rounded-xl border bg-card p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Current subscription
            </p>
            <h2 className="flex items-center gap-2 font-heading text-2xl tracking-tight">
              {subscription.plan === "premium" ? (
                <>
                  <CrownIcon className="size-5 text-primary" />
                  Premium
                </>
              ) : (
                "Free"
              )}
              <Badge variant={status.variant}>{status.label}</Badge>
            </h2>
            <p className="text-sm text-muted-foreground">
              {subscription.plan === "premium"
                ? subscription.expiresAt
                  ? `Active until ${formatDate(subscription.expiresAt)} · renews automatically for the next period when you upgrade again.`
                  : "Unlimited active menu items unlocked."
                : "Up to 3 active menu items. Upgrade any time for unlimited."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {subscription.plan === "free" ? (
              <UpgradeButton
                priceLabel={
                  subscription.price > 0
                    ? `${formatBdt(subscription.price)}/mo`
                    : "Premium"
                }
              />
            ) : (
              <span className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
                <CalendarClockIcon className="size-4" />
                {subscription.expiresAt
                  ? `Expires ${formatDate(subscription.expiresAt)}`
                  : "No expiry recorded"}
              </span>
            )}
          </div>
        </div>

        <div className="mt-5 grid gap-4 border-t pt-5 sm:grid-cols-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Active items
            </p>
            <p className="mt-1 font-heading text-2xl tabular-nums">
              {subscription.activeCount}
              {subscription.activeLimit === null ? (
                <span className="text-sm font-normal text-muted-foreground">
                  {" "}
                  / unlimited
                </span>
              ) : (
                <span className="text-sm font-normal text-muted-foreground">
                  {" "}
                  / {subscription.activeLimit}
                </span>
              )}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Can create now
            </p>
            <p className="mt-1 font-heading text-2xl">
              {subscription.canCreate ? "Yes" : "No"}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Plan status
            </p>
            <p className="mt-1 font-heading text-2xl capitalize">
              {subscription.status}
            </p>
          </div>
        </div>
      </section>

      {/* ---- plan comparison ---- */}
      <section aria-label="Plans" className="grid gap-4 lg:grid-cols-2">
        {subscription.plans.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            isCurrent={plan.id === subscription.plan}
            benefits={
              plan.id === "premium"
                ? subscription.benefits
                : [
                    "List up to 3 active menu items",
                    "Show images, prices and locations",
                    "Accept or reject customer orders",
                    "Visible in the public catalog once approved",
                  ]
            }
          />
        ))}
      </section>

      {/* ---- payment history ---- */}
      <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <header className="flex items-center gap-2 border-b bg-muted/40 px-4 py-3">
          <ReceiptTextIcon className="size-4 text-muted-foreground" />
          <h2 className="font-heading text-base">Payment history</h2>
          <span className="ml-auto text-xs text-muted-foreground">
            {payments.meta.total} record{payments.meta.total === 1 ? "" : "s"}
          </span>
        </header>

        {payments.payments.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <SparklesIcon className="mx-auto size-8 text-muted-foreground/60" />
            <p className="mt-3 text-sm font-medium">No payments yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Upgrade to Premium and the payment will be listed here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-4 py-3 font-medium">Date</th>
                  <th scope="col" className="px-4 py-3 font-medium">Plan</th>
                  <th scope="col" className="px-4 py-3 font-medium">Method</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {payments.payments.map((payment) => (
                  <tr key={payment.id}>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDateTime(payment.createdAt)}
                    </td>
                    <td className="px-4 py-3 capitalize">
                      {payment.plan ?? payment.type}
                      {payment.periodDays ? (
                        <span className="text-xs text-muted-foreground">
                          {" "}
                          · {payment.periodDays}d
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 capitalize text-muted-foreground">
                      {payment.method ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          payment.status === "paid"
                            ? "default"
                            : payment.status === "pending"
                              ? "outline"
                              : "destructive"
                        }
                      >
                        {payment.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums">
                      {formatBdt(payment.amount)}{" "}
                      <span className="text-xs font-normal text-muted-foreground">
                        {payment.currency}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function PlanCard({
  plan,
  isCurrent,
  benefits,
}: {
  plan: PlanDefinition;
  isCurrent: boolean;
  benefits: string[];
}) {
  const premium = plan.id === "premium";
  return (
    <article
      className={
        premium
          ? "flex flex-col rounded-xl border border-primary/30 bg-primary/5 p-5 shadow-sm"
          : "flex flex-col rounded-xl border bg-card p-5 shadow-sm"
      }
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-heading text-xl tracking-tight">
          {premium ? <CrownIcon className="size-5 text-primary" /> : null}
          {plan.name}
        </h2>
        {isCurrent ? <Badge>Current plan</Badge> : null}
      </div>

      <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>

      <p className="mt-4 font-heading text-3xl tracking-tight">
        {plan.price === 0 ? "৳0" : formatBdt(plan.price)}
        {plan.periodDays ? (
          <span className="text-sm font-normal text-muted-foreground">
            {" "}
            / {plan.periodDays} days
          </span>
        ) : (
          <span className="text-sm font-normal text-muted-foreground">
            {" "}
            / forever
          </span>
        )}
      </p>
      <p className="text-xs text-muted-foreground">
        Active items:{" "}
        {plan.activeLimit === null ? "unlimited" : `up to ${plan.activeLimit}`}
      </p>

      <ul className="mt-4 flex-1 space-y-2">
        {benefits.map((benefit) => (
          <BenefitRow key={benefit}>{benefit}</BenefitRow>
        ))}
      </ul>
    </article>
  );
}

function SubscriptionPageIntro() {
  return (
    <header className="space-y-1">
      <p className="text-sm font-medium uppercase tracking-[0.1em] text-muted-foreground">
        Vendor dashboard
      </p>
      <h1 className="font-heading text-3xl tracking-tight">Subscription</h1>
      <p className="text-muted-foreground">
        Free and Premium plans, what each unlocks, and every payment recorded
        against your account.
      </p>
    </header>
  );
}
