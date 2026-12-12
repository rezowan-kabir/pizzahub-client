import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  dashboardPathForRole,
  toSessionUser,
  type Role,
  type SessionUser,
} from "@/lib/auth-fields";

// ---------------------------------------------------------------------------
// Server-side session helpers for protected pages. The session (and role) is
// always resolved from the Better Auth cookie on the server — the client can
// never claim a role it does not have.
// ---------------------------------------------------------------------------

/** Current session for the incoming request, or null. */
export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

/**
 * Require an authenticated, unblocked user; optionally restrict to one role.
 * - Not signed in        → /sign-in
 * - Blocked account      → /sign-in
 * - Wrong role           → that user's own dashboard (no dead-end 404s)
 *
 * Returns the normalized `SessionUser` so pages never deal with Better
 * Auth's loosely typed additional fields.
 */
export async function requireSession(
  role?: Role
): Promise<{ user: SessionUser }> {
  const session = await getSession();
  if (!session) {
    redirect("/sign-in");
  }
  const user = toSessionUser(session.user);
  if (user.isBlocked) {
    redirect("/sign-in");
  }
  if (role && user.role !== role) {
    redirect(dashboardPathForRole(user.role));
  }
  return { user };
}
