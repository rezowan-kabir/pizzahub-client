// Types for the Vendor Dashboard API
// (pizzahub-server/src/controllers/order.controller.js and
//  pizzahub-server/src/controllers/subscription.controller.js, plus the
//  vendor-scoped view of menu.controller.js → listVendorMenu).

/** Approval state of a menu item. */
export type MenuApprovalStatus = "pending" | "approved" | "rejected";

/**
 * Lifecycle of an order.
 * `pending` is the only actionable state: a vendor decides it
 * (accept/reject) and the customer who placed it may cancel it. Every
 * transition out of `pending` happens exactly once.
 */
export type OrderStatus = "pending" | "accepted" | "rejected" | "cancelled";

export type SubscriptionPlan = "free" | "premium";

/** Derived state shown on the subscription page. */
export type SubscriptionStatus = "free" | "active" | "expired";

// ---------------------------------------------------------------------------
// Menu (vendor view — toVendorItem)
// ---------------------------------------------------------------------------

export interface VendorMenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  location: string;
  shortDescription: string;
  description: string;
  ingredients: string[];
  allergens: string[];
  images: string[];
  image: string | null;
  vendorId: string | null;
  vendorName: string | null;
  prepTimeMinutes: number | null;
  featured: boolean;
  status: MenuApprovalStatus;
  isActive: boolean;
  isApproved: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface VendorMenuMeta {
  total: number;
  active: number;
  inactive: number;
  pending: number;
  approved: number;
  rejected: number;
  filteredStatus: MenuApprovalStatus | null;
  plan: SubscriptionPlan;
  /** `null` means unlimited (premium). */
  activeLimit: number | null;
  activeCount: number;
  canCreate: boolean;
}

export interface VendorMenuResponse {
  items: VendorMenuItem[];
  meta: VendorMenuMeta;
}

// ---------------------------------------------------------------------------
// Orders (vendor view — toVendorOrder)
// ---------------------------------------------------------------------------

export interface VendorOrder {
  id: string;
  itemId: string | null;
  itemName: string | null;
  /** Snapshot of the item photo at order time (null for legacy orders). */
  itemImage: string | null;
  category: string | null;
  location: string | null;
  unitPrice: number;
  quantity: number;
  total: number;
  vendor: { id: string | null; name: string | null; email: string | null };
  placedBy: { id: string | null; name: string | null; email: string | null; role: string | null };
  deliveryDate: string | null;
  deliveryAddress: string | null;
  message: string | null;
  status: OrderStatus;
  createdAt: string | null;
  updatedAt: string | null;
  decidedAt: string | null;
  /** Set when the customer cancelled a pending order. */
  cancelledAt: string | null;
}

export interface VendorOrderMeta {
  /** ALL of the scoped orders — pending + accepted + rejected + cancelled. */
  total: number;
  pending: number;
  accepted: number;
  rejected: number;
  cancelled: number;
  filteredStatus: OrderStatus | null;
  /** Size of the currently filtered page set. */
  filteredTotal: number;
  page: number;
  limit: number;
  pages: number;
}

export interface VendorOrderResponse {
  orders: VendorOrder[];
  meta: VendorOrderMeta;
}

// ---------------------------------------------------------------------------
// Orders (customer view — same payload shape, scoped by `placedBy.id`)
// ---------------------------------------------------------------------------

/** One order as seen by the customer who placed it. */
export type CustomerOrder = VendorOrder;

export interface CustomerOrderResponse {
  orders: CustomerOrder[];
  meta: VendorOrderMeta;
}

// ---------------------------------------------------------------------------
// Subscription
// ---------------------------------------------------------------------------

export interface PlanDefinition {
  id: SubscriptionPlan;
  name: string;
  price: number;
  periodDays: number | null;
  activeLimit: number | null;
  description: string;
}

export interface SubscriptionState {
  plan: SubscriptionPlan;
  /** What is stored on the account (a premium row can be EXPIRED). */
  storedPlan: SubscriptionPlan;
  status: SubscriptionStatus;
  expiresAt: string | null;
  activeCount: number;
  activeLimit: number | null;
  canCreate: boolean;
  /** Price the caller would pay to upgrade right now (0 when premium). */
  price: number;
  plans: PlanDefinition[];
  benefits: string[];
}

export interface SubscriptionResponse {
  subscription: SubscriptionState;
  paymentId?: string;
}

export interface PaymentRecord {
  id: string;
  type: string;
  amount: number;
  currency: string;
  status: string;
  plan: string | null;
  periodDays: number | null;
  method: string | null;
  createdAt: string | null;
}

export interface PaymentListResponse {
  payments: PaymentRecord[];
  meta: { total: number; page: number; limit: number; pages: number };
}
