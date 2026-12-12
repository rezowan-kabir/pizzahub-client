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

// Admin dashboard — protected: admin role only (server-side check).
// Admin accounts are never created through any public flow; they are seeded
// directly in the database (see README / phase report).
export default async function AdminPage() {
  const { user } = await requireSession("admin");

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <header className="space-y-1">
        <p className="text-sm font-medium uppercase tracking-[0.1em] text-muted-foreground">
          Admin console
        </p>
        <h1 className="font-heading text-3xl tracking-tight">{user.name}</h1>
        <p className="text-muted-foreground">
          Platform oversight: users, vendors and settlements.
        </p>
      </header>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Card className="border-border bg-card shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Administrator</CardTitle>
            <CardDescription>Signed-in account</CardDescription>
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
              <span className="text-muted-foreground">Role</span>
              <span className="rounded-md bg-primary px-2 py-0.5 text-xs font-medium uppercase tracking-wide text-primary-foreground">
                {user.role}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">User management</CardTitle>
            <CardDescription>Coming in the next module</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Blocking accounts, approving vendors and reviewing platform metrics
            will be available here once the admin module ships.
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
