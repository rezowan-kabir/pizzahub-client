import { Badge } from "@/components/ui/badge";
import type { OrderStatus } from "@/types/dashboard";

// ---------------------------------------------------------------------------
// The one place an order status becomes a label + colour, shared by the
// customer dashboard and the vendor queue so the two never disagree.
// ---------------------------------------------------------------------------

const STATUS_PRESENTATION: Record<
  OrderStatus,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  pending: { label: "Pending", variant: "outline" },
  accepted: { label: "Accepted", variant: "default" },
  rejected: { label: "Rejected", variant: "destructive" },
  cancelled: { label: "Cancelled", variant: "secondary" },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const presentation = STATUS_PRESENTATION[status] ?? {
    label: status,
    variant: "secondary" as const,
  };
  return <Badge variant={presentation.variant}>{presentation.label}</Badge>;
}
