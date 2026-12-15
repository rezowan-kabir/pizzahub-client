import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Dashboard metric card. Deliberately presentational: the value and label
// are computed server-side from real API data, never from client state.
// ---------------------------------------------------------------------------

export function StatCard({
  label,
  value,
  hint,
  icon,
  accent = false,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border bg-card p-4 shadow-sm",
        accent && "border-primary/30 bg-primary/5"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        {icon ? (
          <span
            aria-hidden
            className={cn(
              "flex size-7 shrink-0 items-center justify-center rounded-md",
              accent
                ? "bg-primary/15 text-primary"
                : "bg-secondary text-secondary-foreground"
            )}
          >
            {icon}
          </span>
        ) : null}
      </div>
      <p className="mt-3 font-heading text-3xl leading-none tracking-tight">
        {value}
      </p>
      {hint ? (
        <p className="mt-3 text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
