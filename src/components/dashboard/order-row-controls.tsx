"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckIcon, Loader2Icon, XIcon } from "lucide-react";
import { api, ApiClientError } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { notify } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { OrderStatus, VendorOrder } from "@/types/dashboard";

// ---------------------------------------------------------------------------
// Accept / Reject for one pending order.
//
// Confirmation is required (the action is irreversible — the API answers
// 409 for anything that is no longer pending), and after a successful call
// router.refresh() re-renders the server component so the row shows the
// status the API actually stored.
// ---------------------------------------------------------------------------

function messageOf(error: unknown, fallback: string): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function OrderRowControls({ order }: { order: VendorOrder }) {
  const router = useRouter();
  const [pendingDecision, setPendingDecision] = React.useState<
    "accepted" | "rejected" | null
  >(null);
  const [busy, setBusy] = React.useState(false);

  async function decide(status: Exclude<OrderStatus, "pending">) {
    setBusy(true);
    try {
      await api.patch(`/api/v1/orders/${order.id}/status`, { status });
      notify.success({
        title: status === "accepted" ? "Order accepted" : "Order rejected",
        description: `${order.itemName ?? "The order"} × ${order.quantity} for ${
          order.placedBy.name ?? "the customer"
        }.`,
      });
      setPendingDecision(null);
      router.refresh();
    } catch (error) {
      notify.error({
        title: "Couldn't update the order",
        description: messageOf(error, "It may already have been decided."),
      });
      // The API is the source of truth — reload the row either way.
      setPendingDecision(null);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (order.status !== "pending") {
    return (
      <span className="text-xs text-muted-foreground">
        {order.status === "cancelled"
          ? `Cancelled by the customer${
              order.cancelledAt ? ` · ${formatDateTime(order.cancelledAt)}` : ""
            }`
          : `Decided${order.decidedAt ? ` · ${formatDateTime(order.decidedAt)}` : ""}`}
      </span>
    );
  }

  return (
    <>
      <div className="flex items-center justify-end gap-2">
        <Button
          size="sm"
          disabled={busy}
          onClick={() => setPendingDecision("accepted")}
        >
          {busy ? (
            <Loader2Icon className="animate-spin" />
          ) : (
            <CheckIcon />
          )}
          Accept
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={busy}
          onClick={() => setPendingDecision("rejected")}
        >
          <XIcon />
          Reject
        </Button>
      </div>

      <AlertDialog
        open={pendingDecision !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDecision(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pendingDecision === "rejected"
                ? "Reject this order?"
                : "Accept this order?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {order.itemName ?? "The item"} × {order.quantity} —{" "}
              {order.placedBy.name ?? "the customer"}
              {order.deliveryDate ? `, delivery ${order.deliveryDate}` : ""}.
              This decision is final; the order cannot be decided again.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant={pendingDecision === "rejected" ? "destructive" : "default"}
              disabled={busy}
              onClick={(event: React.MouseEvent) => {
                event.preventDefault();
                if (pendingDecision) void decide(pendingDecision);
              }}
            >
              {busy ? (
                <>
                  <Loader2Icon className="animate-spin" />
                  Saving…
                </>
              ) : pendingDecision === "rejected" ? (
                "Reject order"
              ) : (
                "Accept order"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
