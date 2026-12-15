import {
  PageHeaderSkeleton,
  StatCardsSkeleton,
} from "@/components/dashboard/skeletons";

export default function VendorOrdersLoading() {
  return (
    <div className="space-y-6">
      <PageHeaderSkeleton />
      <StatCardsSkeleton count={3} />
      <div className="space-y-4">
        <div className="h-40 rounded-xl border bg-card shadow-sm" aria-hidden />
        <div className="h-40 rounded-xl border bg-card shadow-sm" aria-hidden />
      </div>
    </div>
  );
}
