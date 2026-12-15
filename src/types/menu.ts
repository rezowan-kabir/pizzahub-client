// Shared types for the public menu + ordering API
// (pizzahub-server/src/controllers/menu.controller.js and order.controller.js).

/** Sort keys accepted by GET /api/v1/menu. */
export type MenuSort = "default" | "price-asc" | "price-desc";

/** Normalized filter state for the browse page (all values optional). */
export interface MenuQuery {
  search?: string;
  category?: string;
  location?: string;
  sort?: MenuSort;
}

/** One item as returned by the list endpoint (public fields only). */
export interface MenuListItem {
  id: string;
  name: string;
  category: string;
  price: number;
  location: string;
  shortDescription: string;
  image: string | null;
  images: string[];
  vendorName: string | null;
  prepTimeMinutes: number | null;
  featured: boolean;
}

/** Facets + pagination info for the current filter combination. */
export interface MenuListMeta {
  total: number;
  count: number;
  limit: number;
  sort: MenuSort;
  search: string;
  category: string;
  location: string;
  featured: boolean;
}

export interface MenuListResponse {
  items: MenuListItem[];
  categories: string[];
  locations: string[];
  meta: MenuListMeta;
}

/**
 * What the current caller may do with an item:
 * - GUEST     → not signed in (must sign in to see details / order)
 * - ADMIN     → signed in as admin (cannot place customer orders)
 * - OWN_ITEM  → signed in as the vendor who owns this item
 * - null      → ordering allowed
 */
export type OrderAccessReason = "GUEST" | "ADMIN" | "OWN_ITEM" | null;

export interface OrderAccess {
  authenticated: boolean;
  canOrder: boolean;
  reason: OrderAccessReason;
}

/** Private extras — only present for signed-in callers. */
export interface MenuItemDetails {
  description: string;
  ingredients: string[];
  allergens: string[];
  vendor: {
    id: string | null;
    name: string | null;
    email: string | null;
    phone: string | null;
    since: string | null;
  };
}

/** Full detail payload for GET /api/v1/menu/:id. */
export interface MenuDetail {
  id: string;
  name: string;
  category: string;
  price: number;
  location: string;
  shortDescription: string;
  images: string[];
  vendorName: string | null;
  prepTimeMinutes: number | null;
  featured: boolean;
  details: MenuItemDetails | null;
  access: OrderAccess;
}

export interface MenuDetailResponse {
  item: MenuDetail;
}

/** Body of POST /api/v1/orders. */
export interface CreateOrderRequest {
  itemId: string;
  quantity?: number;
  /** `YYYY-MM-DD`, today … +90 days (backend re-validates everything). */
  deliveryDate: string;
  deliveryAddress: string;
  message?: string;
}

/** Order as returned by POST /api/v1/orders (server-side snapshot). */
export interface OrderSummary {
  id: string;
  itemId: string;
  itemName: string;
  category: string;
  location: string;
  unitPrice: number;
  quantity: number;
  total: number;
  vendor: { id: string; name: string | null; email: string | null };
  placedBy: { id: string; name: string; email: string; role: string };
  deliveryDate: string | null;
  deliveryAddress: string | null;
  message: string | null;
  status: string;
}

export interface CreateOrderResponse {
  order: OrderSummary;
}
