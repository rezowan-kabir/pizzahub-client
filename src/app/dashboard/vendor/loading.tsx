import { PageHeaderSkeleton, StatCardsSkeleton, TableSkeleton } from "@/components/dashboard/skeletons";

// Plain Suspense fallback for the overview segment (Cache Components treats
// `loading.tsx` as a regular boundary) — static markup, so it streams first.
export default function VendorOverviewLoading() {
  return (
    <div className="space-y-6">
      <PageHeaderSkeleton />
      <StatCardsSkeleton />
      <TableSkeleton rows={4} />
    </div>
  );
}
