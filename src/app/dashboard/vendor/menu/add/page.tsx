import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";
import { requireSession } from "@/lib/session";
import { fetchSubscription, fetchVendorMenu } from "@/lib/dashboard";
import { Button } from "@/components/ui/button";
import { MenuForm } from "@/components/dashboard/menu-form";
import { DashboardError } from "@/components/dashboard/error-panel";

// Session cookie read per request — this route renders on every request.
export const instant = false;

export const metadata = {
  title: "Add menu item · Vendor dashboard",
};

/**
 * Add a menu item. The plan usage comes from the subscription endpoint and
 * the menu endpoint (belt and braces: the API re-checks the cap on create,
 * this only drives the banner and the disabled state).
 */
export default async function AddMenuItemPage() {
  const { user } = await requireSession("vendor");

  let data: Awaited<ReturnType<typeof loadFormContext>>;
  try {
    data = await loadFormContext();
  } catch (error) {
    return (
      <div className="space-y-6">
        <AddPageIntro />
        <DashboardError
          message={error instanceof Error ? error.message : undefined}
          retryHref="/dashboard/vendor/menu/add"
        />
      </div>
    );
  }

  const { menu, subscription } = data;

  return (
    <div className="space-y-6">
      <AddPageIntro />

      <div className="rounded-xl border bg-card p-5 shadow-sm md:p-6">
        <MenuForm
          mode="add"
          plan={subscription.plan}
          activeCount={subscription.activeCount}
          activeLimit={subscription.activeLimit}
          canCreate={subscription.canCreate && menu.meta.canCreate}
        />
      </div>

      <p className="text-xs text-muted-foreground">
        Signed in as {user.name} · new items start as pending and appear in the
        public catalog once an admin approves them.
      </p>
    </div>
  );
}

async function loadFormContext() {
  const [subscription, menu] = await Promise.all([
    fetchSubscription(),
    fetchVendorMenu(),
  ]);
  return { subscription: subscription.subscription, menu };
}

function AddPageIntro() {
  return (
    <header className="space-y-1">
      <p className="text-sm font-medium uppercase tracking-[0.1em] text-muted-foreground">
        Vendor dashboard
      </p>
      <h1 className="font-heading text-3xl tracking-tight">Add menu item</h1>
      <p className="text-muted-foreground">
        Name, category, description, price, location and a photo — it goes to
        the approval queue as soon as you save.
      </p>
      <Button
        variant="ghost"
        size="sm"
        className="-ml-2 mt-2"
        render={<Link href="/dashboard/vendor/menu" />}
      >
        <ArrowLeftIcon />
        Back to my menu
      </Button>
    </header>
  );
}
