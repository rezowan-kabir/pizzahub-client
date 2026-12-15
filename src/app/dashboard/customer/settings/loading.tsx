import { PageHeaderSkeleton, PanelSkeleton } from "@/components/dashboard/skeletons";

export default function CustomerSettingsLoading() {
  return (
    <div className="space-y-6">
      <PageHeaderSkeleton />
      <div className="grid gap-6 lg:grid-cols-2">
        <PanelSkeleton />
        <PanelSkeleton />
      </div>
    </div>
  );
}
