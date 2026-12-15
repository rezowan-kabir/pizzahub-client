import { PageHeaderSkeleton } from "@/components/dashboard/skeletons";

export default function CustomerOrdersLoading() {
  return (
    <div className="space-y-6">
      <PageHeaderSkeleton />
      <div className="flex gap-2" aria-hidden>
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="h-6 w-20 rounded-full bg-muted" />
        ))}
      </div>
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-52 rounded-xl border bg-card shadow-sm" aria-hidden />
        ))}
      </div>
    </div>
  );
}
