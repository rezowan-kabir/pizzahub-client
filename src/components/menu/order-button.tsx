"use client";

import * as React from "react";
import Link from "next/link";
import {
  CalendarDaysIcon,
  Loader2Icon,
  LockIcon,
  MapPinIcon,
  ShoppingCartIcon,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api, ApiClientError } from "@/lib/api";
import { formatBdt, todayIsoDate } from "@/lib/format";
import { notify } from "@/lib/toast";
import type {
  CreateOrderRequest,
  CreateOrderResponse,
  OrderAccess,
} from "@/types/menu";

// ---------------------------------------------------------------------------
// Order button — renders exactly one state from the server-provided `access`
// (no client session lookup needed):
//   guest     → sign-in link that returns to this item
//   canOrder  → opens the delivery dialog → POST /api/v1/orders
//   otherwise → disabled + the reason (admin / own item)
//
// The dialog collects quantity + delivery details. Validation mirrors the
// backend rules exactly (order.controller.js → collectDeliveryFields):
// date is a real calendar day from today to +90 days, address 3–200 chars,
// message ≤500 — the API re-checks everything, this is UX only.
// ---------------------------------------------------------------------------

const MAX_QUANTITY = 20;
const MAX_ADDRESS_LENGTH = 200;
const MAX_MESSAGE_LENGTH = 500;
const MAX_DELIVERY_DAYS_AHEAD = 90;

const REASON_TEXT: Record<string, string> = {
  ADMIN: "Admins cannot place customer orders.",
  OWN_ITEM: "You can't order your own item.",
};

interface FormValues {
  quantity: string;
  deliveryDate: string;
  deliveryAddress: string;
  message: string;
}

type FieldErrors = Partial<Record<keyof FormValues, string>>;

function validate(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};

  const quantity = Number(values.quantity);
  if (
    values.quantity.trim() === "" ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > MAX_QUANTITY
  ) {
    errors.quantity = `Quantity must be a whole number between 1 and ${MAX_QUANTITY}.`;
  }

  const date = values.deliveryDate;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    errors.deliveryDate = "Pick a delivery date.";
  } else {
    const today = todayIsoDate();
    const max = todayIsoDate(MAX_DELIVERY_DAYS_AHEAD);
    if (date < today) {
      errors.deliveryDate = "Delivery cannot be in the past.";
    } else if (date > max) {
      errors.deliveryDate = `Delivery must be within ${MAX_DELIVERY_DAYS_AHEAD} days.`;
    }
  }

  const address = values.deliveryAddress.trim();
  if (address.length < 3 || address.length > MAX_ADDRESS_LENGTH) {
    errors.deliveryAddress = `Address must be between 3 and ${MAX_ADDRESS_LENGTH} characters.`;
  }

  if (values.message.trim().length > MAX_MESSAGE_LENGTH) {
    errors.message = `Message must be at most ${MAX_MESSAGE_LENGTH} characters.`;
  }

  return errors;
}

interface OrderButtonProps {
  itemId: string;
  itemName: string;
  unitPrice: number;
  access: OrderAccess;
}

export function OrderButton({
  itemId,
  itemName,
  unitPrice,
  access,
}: OrderButtonProps) {
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [values, setValues] = React.useState<FormValues>({
    quantity: "1",
    deliveryDate: todayIsoDate(1),
    deliveryAddress: "",
    message: "",
  });

  function update(key: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  const quantity = Number(values.quantity);
  const total =
    Number.isFinite(quantity) && quantity >= 1 ? unitPrice * quantity : null;

  async function placeOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate(values);
    if (Object.values(found).some(Boolean)) {
      setErrors(found);
      notify.error({
        title: "Check the delivery details",
        description: Object.values(found).find(Boolean) ?? "Some fields need attention.",
      });
      return;
    }

    setPending(true);
    try {
      const payload: CreateOrderRequest = {
        itemId,
        quantity: Number(values.quantity),
        deliveryDate: values.deliveryDate,
        deliveryAddress: values.deliveryAddress.trim(),
        ...(values.message.trim() ? { message: values.message.trim() } : {}),
      };
      const { order } = await api.post<CreateOrderResponse>(
        "/api/v1/orders",
        payload
      );
      notify.success({
        title: "Order placed",
        description: `${order.itemName} × ${order.quantity} — ${formatBdt(
          order.total
        )} · delivery ${order.deliveryDate}`,
      });
      setOpen(false);
      setValues((current) => ({
        ...current,
        quantity: "1",
        deliveryAddress: "",
        message: "",
      }));
      setErrors({});
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Please check your connection and try again.";
      notify.error({ title: "Could not place order", description: message });
    } finally {
      setPending(false);
    }
  }

  if (!access.authenticated) {
    return (
      <div className="space-y-2">
        <Link
          href={`/sign-in?callbackURL=${encodeURIComponent(`/menu/${itemId}`)}`}
          className={buttonVariants({ size: "lg", className: "w-full sm:w-auto" })}
        >
          <LockIcon className="size-4" aria-hidden="true" />
          Sign in to Order
        </Link>
        <p className="text-sm text-muted-foreground">
          Ordering requires an account — we&apos;ll bring you right back here.
        </p>
      </div>
    );
  }

  if (!access.canOrder) {
    return (
      <div className="space-y-2">
        <Button size="lg" className="w-full sm:w-auto" disabled aria-disabled="true">
          <ShoppingCartIcon className="size-4" aria-hidden="true" />
          Order Now
        </Button>
        <p className="text-sm text-muted-foreground">
          {REASON_TEXT[access.reason ?? ""] ??
            "Ordering is not available for your account."}
        </p>
      </div>
    );
  }

  return (
    <>
      <Button
        type="button"
        size="lg"
        className="w-full sm:w-auto"
        onClick={() => setOpen(true)}
      >
        <ShoppingCartIcon className="size-4" aria-hidden="true" />
        Order Now
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Order {itemName}</DialogTitle>
            <DialogDescription>
              {formatBdt(unitPrice)} each — tell us how many and where to
              deliver it.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={placeOrder} noValidate className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="order-quantity">Quantity</Label>
                <Input
                  id="order-quantity"
                  type="number"
                  min={1}
                  max={MAX_QUANTITY}
                  step={1}
                  inputMode="numeric"
                  value={values.quantity}
                  onChange={(event) => update("quantity", event.target.value)}
                  aria-invalid={Boolean(errors.quantity)}
                />
                {errors.quantity ? (
                  <p role="alert" className="text-xs text-destructive">
                    {errors.quantity}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="order-date" className="flex items-center gap-1.5">
                  <CalendarDaysIcon className="size-3.5" aria-hidden="true" />
                  Delivery date
                </Label>
                <Input
                  id="order-date"
                  type="date"
                  min={todayIsoDate()}
                  max={todayIsoDate(MAX_DELIVERY_DAYS_AHEAD)}
                  value={values.deliveryDate}
                  onChange={(event) => update("deliveryDate", event.target.value)}
                  aria-invalid={Boolean(errors.deliveryDate)}
                />
                {errors.deliveryDate ? (
                  <p role="alert" className="text-xs text-destructive">
                    {errors.deliveryDate}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="order-address" className="flex items-center gap-1.5">
                <MapPinIcon className="size-3.5" aria-hidden="true" />
                Delivery address
              </Label>
              <Textarea
                id="order-address"
                rows={2}
                maxLength={MAX_ADDRESS_LENGTH}
                placeholder="House 12, Road 5, Gulshan Avenue, Dhaka"
                value={values.deliveryAddress}
                onChange={(event) =>
                  update("deliveryAddress", event.target.value)
                }
                aria-invalid={Boolean(errors.deliveryAddress)}
              />
              <p className="text-xs text-muted-foreground">
                {values.deliveryAddress.trim().length}/{MAX_ADDRESS_LENGTH}
              </p>
              {errors.deliveryAddress ? (
                <p role="alert" className="text-xs text-destructive">
                  {errors.deliveryAddress}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="order-message">
                Additional message
                <span className="ml-1.5 font-normal text-muted-foreground">
                  (optional)
                </span>
              </Label>
              <Textarea
                id="order-message"
                rows={2}
                maxLength={MAX_MESSAGE_LENGTH}
                placeholder="Ring the bell twice, no onions please…"
                value={values.message}
                onChange={(event) => update("message", event.target.value)}
                aria-invalid={Boolean(errors.message)}
              />
              <p className="text-xs text-muted-foreground">
                {values.message.trim().length}/{MAX_MESSAGE_LENGTH}
              </p>
              {errors.message ? (
                <p role="alert" className="text-xs text-destructive">
                  {errors.message}
                </p>
              ) : null}
            </div>

            <div className="flex items-baseline justify-between rounded-lg bg-muted/40 px-3 py-2 text-sm">
              <span className="text-muted-foreground">
                {formatBdt(unitPrice)} × {values.quantity || "1"}
              </span>
              <span className="font-medium tabular-nums">
                {total !== null ? formatBdt(total) : "—"}
              </span>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                disabled={pending}
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={pending} aria-busy={pending}>
                {pending ? (
                  <>
                    <Loader2Icon className="animate-spin" aria-hidden="true" />
                    Placing order…
                  </>
                ) : (
                  <>
                    <ShoppingCartIcon className="size-4" aria-hidden="true" />
                    Place order
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
