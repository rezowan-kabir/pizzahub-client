import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireSession } from "@/lib/session";

// Session cookie read per request — this route renders on every request.
export const instant = false;

// Vendor dashboard — protected: vendor role only (server-side check).
export default async function VendorPage() {
  const { user } = await requireSession("vendor");

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <header className="space-y-1">
        <p className="text-sm font-medium uppercase tracking-[0.1em] text-muted-foreground">
          Vendor dashboard
        </p>
        <h1 className="font-heading text-3xl tracking-tight">
          {user.name}
        </h1>
        <p className="text-muted-foreground">
          Manage your store, menu and incoming orders.
        </p>
      </header>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Card className="border-border bg-card shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Store profile</CardTitle>
            <CardDescription>What customers see</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-4">
              <span className="text-muted-foreground">Name</span>
              <span className="font-medium">{user.name}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-muted-foreground">Email</span>
              <span className="font-medium">{user.email}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-muted-foreground">Status</span>
              <span className="rounded-md bg-secondary px-2 py-0.5 text-xs font-medium uppercase tracking-wide text-secondary-foreground">
                {user.isBlocked ? "Blocked" : "Active"}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Menu &amp; orders</CardTitle>
            <CardDescription>Coming in the next module</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Pizza catalogue management, pricing and the live order queue will
            appear here once the menu module ships.
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
