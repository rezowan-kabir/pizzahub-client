import { cn } from "cn";
import { Skeleton } from "@/components/ui/skeleton";

// ---------------------------------------------------------------------------
// Reusable loading skeletons. Wrap usage in aria-busy regions and mark
// decorative skeletons with aria-hidden (done below).
// ---------------------------------------------------------------------------

/** Stacked text lines of varying width — paragraphs, list items, meta rows. */
export function SkeletonText({
  lines = 3,
  className,
}: {
  lines?: number;
  className?: string;
}) {
  return (
    <div
      className={cn("flex flex-col gap-2", className)}
      aria-hidden="true"
    >
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          className={cn(
            "h-4",
            index === lines - 1 && lines > 1 ? "w-3/5" : "w-full"
          )}
        />
      ))}
    </div>
  );
}

/** Placeholder for a primary action (buttons, CTAs). */
export function SkeletonButton({ className }: { className?: string }) {
  return <Skeleton className={cn("h-8 w-24 rounded-lg", className)} aria-hidden="true" />;
}

/** Placeholder for a small label (badges, tags, price chips). */
export function SkeletonBadge({ className }: { className?: string }) {
  return <Skeleton className={cn("h-5 w-16 rounded-md", className)} aria-hidden="true" />;
}

/**
 * Full card shape — image block, title, description, price + action row.
 * Matches the proportions of the future pizza/product cards.
 */
export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-4 shadow-sm",
        className
      )}
      aria-hidden="true"
    >
      <Skeleton className="aspect-[4/3] w-full rounded-lg" />
      <Skeleton className="mt-4 h-5 w-2/3" />
      <Skeleton className="mt-2 h-4 w-full" />
      <div className="mt-4 flex items-center justify-between gap-4">
        <Skeleton className="h-5 w-16" />
        <Skeleton className="h-8 w-24 rounded-lg" />
      </div>
    </div>
  );
}
