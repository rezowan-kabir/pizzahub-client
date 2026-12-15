import Link from "next/link";
import { ArrowRightIcon, ShieldCheckIcon, UserIcon } from "lucide-react";
import { requireSession } from "@/lib/session";
import { fetchSubscription } from "@/lib/dashboard";
import { formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChangePasswordForm } from "@/components/dashboard/change-password-form";
import { SignOutButton } from "@/components/dashboard/sign-out-button";

// Session cookie read per request — this route renders on every request.
export const instant = false;

export const metadata = {
  title: "Settings · Vendor dashboard",
};

/**
 * Account settings: profile facts (read-only — they come from the session),
 * the change-password flow and sign-out. The plan block links to the
 * subscription page rather than duplicating it.
 */
export default async function VendorSettingsPage() {
  const { user } = await requireSession("vendor");

  let plan: Awaited<ReturnType<typeof fetchSubscription>>["subscription"] | null =
    null;
  let planError: string | null = null;
  try {
    plan = (await fetchSubscription()).subscription;
  } catch (error) {
    planError = error instanceof Error ? error.message : "Plan info unavailable.";
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <p className="text-sm font-medium uppercase tracking-[0.1em] text-muted-foreground">
          Vendor dashboard
        </p>
        <h1 className="font-heading text-3xl tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Your account details, password and session.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* ---- profile ---- */}
        <section className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="flex items-center gap-2 font-heading text-lg">
            <UserIcon className="size-4 text-muted-foreground" />
            Profile
          </h2>

          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-baseline justify-between gap-4 border-b pb-3">
              <dt className="text-muted-foreground">Name</dt>
              <dd className="truncate font-medium">{user.name}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b pb-3">
              <dt className="text-muted-foreground">Email</dt>
              <dd className="truncate font-medium">{user.email}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b pb-3">
              <dt className="text-muted-foreground">Role</dt>
              <dd>
                <Badge variant="secondary" className="uppercase">
                  {user.role}
                </Badge>
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b pb-3">
              <dt className="text-muted-foreground">Plan</dt>
              <dd>
                <Badge
                  variant={user.subscriptionPlan === "premium" ? "default" : "outline"}
                >
                  {user.subscriptionPlan}
                </Badge>
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-muted-foreground">Account status</dt>
              <dd className="font-medium">
                {user.isBlocked ? (
                  <Badge variant="destructive">Blocked</Badge>
                ) : (
                  <Badge variant="default">Active</Badge>
                )}
              </dd>
            </div>
          </dl>

          {planError ? (
            <p className="mt-4 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
              {planError}
            </p>
          ) : plan ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted/40 px-3 py-2 text-sm">
              <span className="text-muted-foreground">
                {plan.activeCount} active item
                {plan.activeCount === 1 ? "" : "s"}
                {plan.activeLimit === null
                  ? " · unlimited"
                  : ` of ${plan.activeLimit}`}
                {plan.expiresAt
                  ? ` · premium until ${formatDate(plan.expiresAt)}`
                  : ""}
              </span>
              <Button variant="ghost" size="sm" render={<Link href="/dashboard/vendor/subscription" />}>
                Manage plan
                <ArrowRightIcon />
              </Button>
            </div>
          ) : null}

          <div className="mt-5 border-t pt-4">
            <SignOutButton />
          </div>
        </section>

        {/* ---- password ---- */}
        <section className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="flex items-center gap-2 font-heading text-lg">
            <ShieldCheckIcon className="size-4 text-muted-foreground" />
            Change password
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            The password is stored by Better Auth; changing it here applies to
            every device signed in with it.
          </p>
          <div className="mt-4">
            <ChangePasswordForm />
          </div>
        </section>
      </div>

      <p className="rounded-xl border bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
        Name, email and role are managed by the authentication system — an
        admin can change them for you. Your session cookie lasts 7 days and
        the API token it carries is short-lived.
      </p>
    </div>
  );
}
