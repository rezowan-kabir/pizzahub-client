import { Suspense } from "react";
import { VendorShell } from "@/components/dashboard/vendor-shell";
import { VendorHeader } from "@/components/dashboard/vendor-header";
import { VendorHeaderSkeleton } from "@/components/dashboard/skeletons";

// ---------------------------------------------------------------------------
// Vendor dashboard shell — responsive sidebar + toolbar.
//
// The shell is static (no session read), so it can be part of the
// prerendered layout; the session-dependent identity block is passed in as
// a slot and wrapped in its own <Suspense>, which Cache Components requires
// for any runtime data access in a layout.
//
// Role enforcement (vendor only) happens in each page through
// requireSession("vendor") — layouts do not re-render on client-side
// navigation, so a gate here would not re-run for nested routes.
// ---------------------------------------------------------------------------

export default function VendorDashboardLayout({
  children,
}: LayoutProps<"/dashboard/vendor">) {
  return (
    <VendorShell
      header={
        <Suspense fallback={<VendorHeaderSkeleton />}>
          <VendorHeader />
        </Suspense>
      }
    >
      {children}
    </VendorShell>
  );
}
