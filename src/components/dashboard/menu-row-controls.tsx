"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2Icon, PencilIcon, Trash2Icon } from "lucide-react";
import { api, ApiClientError } from "@/lib/api";
import { notify } from "@/lib/toast";
import { formatBdt } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { VendorMenuItem } from "@/types/dashboard";

// ---------------------------------------------------------------------------
// Per-row actions for "My Menu": availability switch, edit link and a
// confirmed delete. Every mutation goes to the API (which re-checks plan
// limits and ownership) and then re-renders the server component with
// router.refresh(), so the table always shows server truth.
// ---------------------------------------------------------------------------

function messageOf(error: unknown, fallback: string): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function MenuRowControls({ item }: { item: VendorMenuItem }) {
  const router = useRouter();
  const [active, setActive] = React.useState(item.isActive);
  const [busy, setBusy] = React.useState<"toggle" | "delete" | null>(null);
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  // Re-sync when the SERVER value changes (router.refresh() after a toggle,
  // or an edit elsewhere) — setState during render instead of an effect, per
  // the react-hooks/set-state-in-effect rule.
  const [servedActive, setServedActive] = React.useState(item.isActive);
  if (servedActive !== item.isActive) {
    setServedActive(item.isActive);
    setActive(item.isActive);
  }

  async function toggleAvailability(next: boolean) {
    const previous = active;
    setActive(next);
    setBusy("toggle");
    try {
      await api.patch(`/api/v1/menu/${item.id}/availability`, { isActive: next });
      notify.success({
        title: next ? "Item is live" : "Item switched off",
        description: `${item.name} is now ${next ? "available" : "unavailable"}.`,
      });
      router.refresh();
    } catch (error) {
      setActive(previous);
      notify.error({
        title: "Couldn't change availability",
        description: messageOf(error, "Please try again."),
      });
    } finally {
      setBusy(null);
    }
  }

  async function removeItem() {
    setBusy("delete");
    try {
      await api.delete(`/api/v1/menu/${item.id}`);
      notify.success({
        title: "Menu item deleted",
        description: `${item.name} was removed from your menu.`,
      });
      setConfirmOpen(false);
      router.refresh();
    } catch (error) {
      notify.error({
        title: "Couldn't delete item",
        description: messageOf(error, "Please try again."),
      });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex items-center justify-end gap-1">
      <span className="mr-2 flex items-center gap-2 text-sm text-muted-foreground">
        <Switch
          checked={active}
          disabled={busy === "toggle"}
          onCheckedChange={(value) => toggleAvailability(value)}
          aria-label={`${item.isActive ? "Switch off" : "Switch on"} ${item.name}`}
        />
        <span className="hidden w-16 text-xs sm:inline">
          {busy === "toggle" ? "…" : active ? "Available" : "Off"}
        </span>
      </span>

      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`Edit ${item.name}`}
        render={<Link href={`/dashboard/vendor/menu/${item.id}`} />}
      >
        <PencilIcon />
      </Button>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Delete ${item.name}`}
              disabled={busy === "delete"}
            />
          }
        >
          {busy === "delete" ? (
            <Loader2Icon className="animate-spin" />
          ) : (
            <Trash2Icon />
          )}
        </AlertDialogTrigger>

        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{item.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the item from your menu permanently. Past orders keep
              their own snapshot of it. Current price{" "}
              {formatBdt(item.price)}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={busy === "delete"}
              onClick={(event: React.MouseEvent) => {
                event.preventDefault();
                void removeItem();
              }}
            >
              {busy === "delete" ? (
                <>
                  <Loader2Icon className="animate-spin" />
                  Deleting…
                </>
              ) : (
                "Delete item"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
