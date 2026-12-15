import { PageHeaderSkeleton, TableSkeleton } from "@/components/dashboard/skeletons";

// Plain Suspense fallback for the "My Menu" segment — static markup, so the
// shell streams immediately while the vendor's items are fetched.
export default function VendorMenuLoading() {
  return (
    <div className="space-y-6">
      <PageHeaderSkeleton />
      <TableSkeleton rows={6} />
    </div>
  );
}
