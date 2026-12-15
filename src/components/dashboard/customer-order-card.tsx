"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  CalendarDaysIcon,
  EyeIcon,
  Loader2Icon,
  MapPinIcon,
  MessageSquareTextIcon,
  PizzaIcon,
  StoreIcon,
  XCircleIcon,
} from "lucide-react";
import { api, ApiClientError } from "@/lib/api";
import { formatBdt, formatDate, formatDateTime } from "@/lib/format";
import { notify } from "@/lib/toast";
import { Badge } from "@/components/ui/badge";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { OrderStatusBadge } from "@/components/dashboard/order-status-badge";
import type { CustomerOrder } from "@/types/dashboard";

// ---------------------------------------------------------------------------
// One order in "My Orders": photo, item, vendor, delivery details, status,
// request date — plus the two actions a customer has:
//   • Details  → a dialog with every field the API returned
//   • Cancel   → only while `pending`, behind a confirmation, PATCH
//                /api/v1/orders/:id/cancel (the server re-checks ownership
//                and state; a 409/403 is surfaced, never swallowed)
// ---------------------------------------------------------------------------

function messageOf(error: unknown, fallback: string): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

function Thumb({ order, size }: { order: CustomerOrder; size: number }) {
  if (order.itemImage) {
    return (
      <Image
        src={order.itemImage}
        alt={order.itemName ?? "Menu item"}
        width={size}
        height={size}
        className="shrink-0 rounded-lg object-cover"
        aria-hidden="true"
      />
    );
  }
  return (
    <span
      aria-hidden
      style={{ width: size, height: size }}
      className="flex shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"
    >
      <PizzaIcon className="size-1/2" />
    </span>
  );
}

export function CustomerOrderCard({ order }: { order: CustomerOrder }) {
  const router = useRouter();
  const [detailsOpen, setDetailsOpen] = React.useState(false);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  async function cancelOrder() {
    setBusy(true);
    try {
      await api.patch(`/api/v1/orders/${order.id}/cancel`);
      notify.success({
        title: "Order cancelled",
        description: `${order.itemName ?? "The order"} × ${order.quantity} has been cancelled.`,
      });
      setConfirmOpen(false);
      router.refresh();
    } catch (error) {
      notify.error({
        title: "Couldn't cancel the order",
        description: messageOf(error, "It may already have been decided."),
      });
      // The API is the source of truth — reload the row either way.
      setConfirmOpen(false);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="overflow-hidden rounded-xl border bg-card shadow-sm">
      <div className="flex flex-wrap items-start gap-4 border-b bg-muted/40 px-4 py-3">
        <Thumb order={order} size={56} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-sm font-medium">
              {order.itemName ?? "Menu item"}
              <span className="text-muted-foreground"> × {order.quantity}</span>
            </p>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="truncate text-xs text-muted-foreground">
            {order.category ? `${order.category} · ` : ""}
            {order.location ?? "—"} · {formatBdt(order.unitPrice)} each ·{" "}
            <span className="font-medium text-foreground">
              {formatBdt(order.total)}
            </span>{" "}
            total
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Requested {order.createdAt ? formatDateTime(order.createdAt) : "—"}
            {order.decidedAt
              ? ` · decided ${formatDateTime(order.decidedAt)}`
              : ""}
            {order.cancelledAt
              ? ` · cancelled ${formatDateTime(order.cancelledAt)}`
              : ""}
          </p>
        </div>

        <Badge variant="outline" className="shrink-0 tabular-nums">
          {order.deliveryDate ? formatDate(order.deliveryDate) : "No date"}
        </Badge>
      </div>

      <div className="grid gap-4 px-4 py-4 md:grid-cols-2">
        <dl className="space-y-2 text-sm">
          <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Delivery
          </dt>
          <dd className="flex items-start gap-2 text-muted-foreground">
            <MapPinIcon className="mt-0.5 size-4 shrink-0" />
            <span>{order.deliveryAddress ?? "No address provided"}</span>
          </dd>
          <dd className="flex items-start gap-2 text-muted-foreground">
            <CalendarDaysIcon className="mt-0.5 size-4 shrink-0" />
            <span>
              {order.deliveryDate
                ? formatDate(order.deliveryDate)
                : "No delivery date"}
            </span>
          </dd>
          {order.message ? (
            <dd className="flex items-start gap-2 text-muted-foreground">
              <MessageSquareTextIcon className="mt-0.5 size-4 shrink-0" />
              <span className="text-sm">{order.message}</span>
            </dd>
          ) : null}
        </dl>

        <dl className="space-y-2 text-sm">
          <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Vendor
          </dt>
          <dd className="flex items-start gap-2">
            <StoreIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <span>
              <span className="block font-medium">
                {order.vendor.name ?? "Unknown vendor"}
              </span>
              <span className="block break-all text-xs text-muted-foreground">
                {order.vendor.email ?? "—"}
              </span>
            </span>
          </dd>
        </dl>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t px-4 py-3">
        <Button
          size="sm"
          variant="outline"
          onClick={() => setDetailsOpen(true)}
        >
          <EyeIcon />
          Details
        </Button>
        {order.status === "pending" ? (
          <Button
            size="sm"
            variant="destructive"
            disabled={busy}
            onClick={() => setConfirmOpen(true)}
          >
            <XCircleIcon />
            Cancel order
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground">
            {order.status === "cancelled"
              ? "Cancelled"
              : order.status === "accepted"
                ? "Accepted — in fulfilment"
                : "Rejected by the vendor"}
          </span>
        )}
      </div>

      {/* ---- details dialog ---- */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Order details</DialogTitle>
            <DialogDescription>
              Order {order.id.slice(-8)} · placed{" "}
              {order.createdAt ? formatDateTime(order.createdAt) : "—"}
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-start gap-4">
            <Thumb order={order} size={80} />
            <div className="min-w-0 space-y-1">
              <p className="font-medium">
                {order.itemName ?? "Menu item"} × {order.quantity}
              </p>
              <p className="text-sm text-muted-foreground">
                {formatBdt(order.unitPrice)} each · {formatBdt(order.total)}{" "}
                total
              </p>
              <OrderStatusBadge status={order.status} />
            </div>
          </div>

          <dl className="space-y-3 text-sm">
            <div className="flex items-baseline justify-between gap-4 border-b pb-2">
              <dt className="text-muted-foreground">Delivery date</dt>
              <dd className="text-right font-medium">
                {order.deliveryDate ? formatDate(order.deliveryDate) : "—"}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b pb-2">
              <dt className="text-muted-foreground">Delivery address</dt>
              <dd className="max-w-[60%] text-right font-medium">
                {order.deliveryAddress ?? "—"}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b pb-2">
              <dt className="text-muted-foreground">Vendor</dt>
              <dd className="text-right font-medium">
                {order.vendor.name ?? "—"}
                <span className="block break-all text-xs font-normal text-muted-foreground">
                  {order.vendor.email ?? ""}
                </span>
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b pb-2">
              <dt className="text-muted-foreground">Category</dt>
              <dd className="text-right font-medium">
                {order.category ?? "—"}
                {order.location ? ` · ${order.location}` : ""}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-muted-foreground">Additional message</dt>
              <dd className="max-w-[60%] text-right font-medium">
                {order.message || "None"}
              </dd>
            </div>
          </dl>

          {order.status === "pending" ? (
            <p className="rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
              This order is still pending — you can cancel it until the vendor
              decides.
            </p>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* ---- cancel confirmation ---- */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this order?</AlertDialogTitle>
            <AlertDialogDescription>
              {order.itemName ?? "The order"} × {order.quantity}
              {order.deliveryDate
                ? `, delivery ${formatDate(order.deliveryDate)}`
                : ""}
              . This cannot be undone — the vendor will see it as cancelled.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Keep order</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={busy}
              onClick={(event: React.MouseEvent) => {
                event.preventDefault();
                void cancelOrder();
              }}
            >
              {busy ? (
                <>
                  <Loader2Icon className="animate-spin" />
                  Cancelling…
                </>
              ) : (
                "Cancel order"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </li>
  );
}
