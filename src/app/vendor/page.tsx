import { permanentRedirect } from "next/navigation";

// ---------------------------------------------------------------------------
// Legacy path: the vendor dashboard moved to /dashboard/vendor. This route
// stays as a PERMANENT redirect so no bookmark, link or role-based redirect
// ever breaks — and dashboardPathForRole("vendor") now points at the new
// location directly.
// ---------------------------------------------------------------------------

export default function LegacyVendorPage() {
  permanentRedirect("/dashboard/vendor");
}
