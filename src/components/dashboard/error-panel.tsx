import Link from "next/link";
import { AlertTriangleIcon, RefreshCwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

// ---------------------------------------------------------------------------
// Inline error state for dashboard pages. The API is the source of truth, so
// when it cannot be reached we say so plainly instead of rendering zeros.
// ---------------------------------------------------------------------------

export function DashboardError({
  title = "Couldn't load this section",
  message,
  retryHref,
}: {
  title?: string;
  message?: string;
  retryHref?: string;
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-destructive/30 bg-destructive/5 p-6"
    >
      <div className="flex items-start gap-3">
        <AlertTriangleIcon className="mt-0.5 size-5 shrink-0 text-destructive" />
        <div className="space-y-1">
          <h2 className="font-heading text-base">{title}</h2>
          <p className="text-sm text-muted-foreground">
            {message ?? "The menu API did not respond. Please try again."}
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          render={<Link href={retryHref ?? "/dashboard/vendor"} />}
        >
          <RefreshCwIcon />
          Try again
        </Button>
        <Button variant="ghost" size="sm" render={<Link href="/" />}>
          Back to home
        </Button>
      </div>
    </div>
  );
}
