import { PageHeaderSkeleton, PanelSkeleton } from "@/components/dashboard/skeletons";

export default function VendorSubscriptionLoading() {
  return (
    <div className="space-y-6">
      <PageHeaderSkeleton />
      <PanelSkeleton />
      <div className="grid gap-4 lg:grid-cols-2">
        <PanelSkeleton />
        <PanelSkeleton />
      </div>
      <PanelSkeleton />
    </div>
  );
}
