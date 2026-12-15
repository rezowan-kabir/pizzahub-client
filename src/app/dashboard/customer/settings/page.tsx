import { ShieldCheckIcon, UserIcon } from "lucide-react";
import { requireSession } from "@/lib/session";
import { Badge } from "@/components/ui/badge";
import { ChangePasswordForm } from "@/components/dashboard/change-password-form";
import { SignOutButton } from "@/components/dashboard/sign-out-button";

// Session cookie read per request — this route renders on every request.
export const instant = false;

export const metadata = {
  title: "Settings · Customer dashboard",
};

/**
 * Account settings: profile facts (read-only — they come from the session),
 * the change-password flow (Better Auth) and sign-out.
 */
export default async function CustomerSettingsPage() {
  const { user } = await requireSession("customer");

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h2 className="font-heading text-2xl tracking-tight">Settings</h2>
        <p className="text-muted-foreground">
          Your account details, password and session.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* ---- profile ---- */}
        <section className="rounded-xl border bg-card p-5 shadow-sm">
          <h3 className="flex items-center gap-2 font-heading text-lg">
            <UserIcon className="size-4 text-muted-foreground" />
            Profile
          </h3>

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

          <div className="mt-5 border-t pt-4">
            <SignOutButton />
          </div>
        </section>

        {/* ---- password ---- */}
        <section className="rounded-xl border bg-card p-5 shadow-sm">
          <h3 className="flex items-center gap-2 font-heading text-lg">
            <ShieldCheckIcon className="size-4 text-muted-foreground" />
            Change password
          </h3>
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
