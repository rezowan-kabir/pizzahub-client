import { PageHeaderSkeleton, PanelSkeleton } from "@/components/dashboard/skeletons";

export default function EditMenuItemLoading() {
  return (
    <div className="space-y-6">
      <PageHeaderSkeleton />
      <PanelSkeleton />
    </div>
  );
}
