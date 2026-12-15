"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { RefreshCwIcon, SearchXIcon, TriangleAlertIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

// ---------------------------------------------------------------------------
// Empty + error states for every menu-driven route. The error state is a
// client component so "Try again" can re-run the server fetch via
// router.refresh() — no full page reload needed.
// ---------------------------------------------------------------------------

export function MenuEmptyState({
  title = "No pizzas found",
  description,
}: {
  title?: string;
  description?: string;
}) {
  return (
    <Empty className="border border-border bg-card">
      <EmptyMedia variant="icon">
        <SearchXIcon aria-hidden="true" />
      </EmptyMedia>
      <EmptyTitle className="text-base">{title}</EmptyTitle>
      <EmptyDescription>
        {description ??
          "Try a different name, or clear the filters to see the whole menu."}
      </EmptyDescription>
      <Link
        href="/menu"
        className="text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        Show all pizzas
      </Link>
    </Empty>
  );
}

export function MenuErrorState({
  message = "Something went wrong while fetching the menu.",
}: {
  message?: string;
}) {
  const router = useRouter();

  return (
    <Empty className="border border-destructive/40 bg-card">
      <EmptyMedia variant="icon">
        <TriangleAlertIcon aria-hidden="true" />
      </EmptyMedia>
      <EmptyTitle className="text-base">Couldn&apos;t load the menu</EmptyTitle>
      <EmptyDescription>{message}</EmptyDescription>
      <Button type="button" variant="outline" onClick={() => router.refresh()}>
        <RefreshCwIcon className="size-4" aria-hidden="true" />
        Try again
      </Button>
    </Empty>
  );
}
