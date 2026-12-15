import { StatCardsSkeleton } from "@/components/dashboard/skeletons";

export default function CustomerOverviewLoading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-56 rounded-md bg-muted" aria-hidden />
      <StatCardsSkeleton count={4} />
      <div className="h-56 rounded-xl border bg-card shadow-sm" aria-hidden />
    </div>
  );
}
