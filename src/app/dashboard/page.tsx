import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { dashboardPathForRole, toSessionUser } from "@/lib/auth-fields";

// Session cookie read per request — this route routes on every request.
export const instant = false;

// ---------------------------------------------------------------------------
// Role router. `/dashboard` is the stable, bookmarkable entry point (the
// default sign-in callbackURL): every role lands on the dashboard that
// belongs to them, guests go to sign-in, and blocked accounts are treated
// like guests. The per-role dashboards are:
//   customer → /dashboard/customer   vendor → /dashboard/vendor   admin → /admin
// ---------------------------------------------------------------------------
export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/sign-in");

  const user = toSessionUser(session.user);
  if (user.isBlocked) redirect("/sign-in");

  redirect(dashboardPathForRole(user.role));
}
