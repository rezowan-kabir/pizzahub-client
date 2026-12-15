import { getSession } from "@/lib/session";
import { toSessionUser } from "@/lib/auth-fields";
import { PlanBadge } from "@/components/dashboard/vendor-shell";
import { VendorHeaderSkeleton } from "@/components/dashboard/skeletons";

// ---------------------------------------------------------------------------
// Identity block in the dashboard toolbar.
//
// Rendered inside the layout's <Suspense> (Cache Components: runtime data
// access in a layout needs its own boundary) and deliberately tolerant of a
// missing session — the ROLE gate lives in each page via
// requireSession("vendor"), so a bad session never renders stale chrome.
// ---------------------------------------------------------------------------

export async function VendorHeader() {
  const session = await getSession();
  if (!session) return <VendorHeaderSkeleton />;

  const user = toSessionUser(session.user);
  const initials = user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div className="flex min-w-0 items-center gap-3">
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground"
      >
        {initials || "?"}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium leading-tight">{user.name}</p>
        <p className="truncate text-xs leading-tight text-muted-foreground">
          {user.email}
        </p>
      </div>
      <span className="ml-auto hidden shrink-0 sm:block">
        <PlanBadge plan={user.subscriptionPlan} />
      </span>
    </div>
  );
}
