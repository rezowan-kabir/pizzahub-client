import Link from "next/link";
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

// Customer dashboard — protected: signed-in customers only. Anyone else is
// redirected to the dashboard matching their own role (see lib/session.ts).
export default async function DashboardPage() {
  const { user } = await requireSession("customer");

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <header className="space-y-1">
        <p className="text-sm font-medium uppercase tracking-[0.1em] text-muted-foreground">
          Customer dashboard
        </p>
        <h1 className="font-heading text-3xl tracking-tight">
          Hi, {user.name.split(" ")[0]}
        </h1>
        <p className="text-muted-foreground">
          Your orders, saved addresses and favourites will live here.
        </p>
      </header>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Card className="border-border bg-card shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Account</CardTitle>
            <CardDescription>Your PizzaHub profile</CardDescription>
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
              <span className="text-muted-foreground">Plan</span>
              <span className="rounded-md bg-secondary px-2 py-0.5 text-xs font-medium uppercase tracking-wide text-secondary-foreground">
                {user.subscriptionPlan}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Recent orders</CardTitle>
            <CardDescription>Nothing here yet</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            <p>
              Once you place your first order it will show up here with live
              delivery tracking.
            </p>
            <Link
              href="/"
              className="mt-4 inline-block font-medium text-primary underline-offset-4 hover:underline"
            >
              Browse the menu →
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
