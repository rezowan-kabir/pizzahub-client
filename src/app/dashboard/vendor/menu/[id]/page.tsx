import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";
import { requireSession } from "@/lib/session";
import { fetchSubscription, fetchVendorMenu } from "@/lib/dashboard";
import { formatBdt } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MenuForm } from "@/components/dashboard/menu-form";
import { DashboardError } from "@/components/dashboard/error-panel";

// Session cookie read per request — this route renders on every request.
export const instant = false;

export const metadata = {
  title: "Edit menu item · Vendor dashboard",
};

/**
 * Edit one of the vendor's OWN items. The list endpoint only ever returns
 * the caller's items, so an id belonging to someone else simply does not
 * exist here → 404 (ownership is re-checked by the API on save anyway).
 */
export default async function EditMenuItemPage({
  params,
}: PageProps<"/dashboard/vendor/menu/[id]">) {
  const { user } = await requireSession("vendor");
  const { id } = await params;

  let data: Awaited<ReturnType<typeof loadItem>>;
  try {
    data = await loadItem(id);
  } catch (error) {
    return (
      <div className="space-y-6">
        <EditPageIntro />
        <DashboardError
          message={error instanceof Error ? error.message : undefined}
          retryHref={`/dashboard/vendor/menu/${id}`}
        />
      </div>
    );
  }

  if (!data.item) notFound();

  const { item, subscription, menu } = data;

  return (
    <div className="space-y-6">
      <EditPageIntro name={item.name} />

      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <Badge
          variant={
            item.status === "approved"
              ? "default"
              : item.status === "rejected"
                ? "destructive"
                : "outline"
          }
        >
          {item.status === "pending"
            ? "Pending review"
            : item.status === "approved"
              ? "Approved"
              : "Rejected"}
        </Badge>
        <Badge variant={item.isActive ? "secondary" : "outline"}>
          {item.isActive ? "Available" : "Switched off"}
        </Badge>
        <span>Price {formatBdt(item.price)}</span>
        {!item.isApproved ? (
          <span className="text-xs">
            Only approved items are visible to customers.
          </span>
        ) : null}
      </div>

      <div className="rounded-xl border bg-card p-5 shadow-sm md:p-6">
        <MenuForm
          mode="edit"
          initial={item}
          plan={subscription.plan}
          activeCount={subscription.activeCount}
          activeLimit={subscription.activeLimit}
          // Editing never increases the active count, so the cap banner is
          // only relevant when the item would be switched on again.
          canCreate={
            item.isActive || subscription.canCreate || menu.meta.canCreate
          }
        />
      </div>

      <p className="text-xs text-muted-foreground">
        Signed in as {user.name} · saving re-runs every validation on the
        server.
      </p>
    </div>
  );
}

async function loadItem(id: string) {
  const [menu, subscription] = await Promise.all([
    fetchVendorMenu(),
    fetchSubscription(),
  ]);
  return {
    item: menu.items.find((entry) => entry.id === id) ?? null,
    subscription: subscription.subscription,
    menu,
  };
}

function EditPageIntro({ name }: { name?: string }) {
  return (
    <header className="space-y-1">
      <p className="text-sm font-medium uppercase tracking-[0.1em] text-muted-foreground">
        Vendor dashboard
      </p>
      <h1 className="font-heading text-3xl tracking-tight">
        {name ? `Edit ${name}` : "Edit menu item"}
      </h1>
      <p className="text-muted-foreground">
        Update the details, swap the photo, or switch availability. Approval
        status is decided by an admin.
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
