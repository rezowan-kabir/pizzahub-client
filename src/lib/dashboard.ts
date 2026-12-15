import { apiFetch } from "@/lib/api";
import { getServerAuthToken } from "@/lib/menu";
import type {
  PaymentListResponse,
  SubscriptionResponse,
  VendorMenuResponse,
  VendorOrderResponse,
} from "@/types/dashboard";

// ---------------------------------------------------------------------------
// Server-side data access for the vendor dashboard pages.
//
// Every fetch carries the cookie-forwarded JWT (getServerAuthToken is
// browser-only), so the Express API can verify the caller and scope the
// response to THEIR OWN menu, orders and subscription. Failures surface as
// ApiClientError and are rendered by each page's error handling — the API is
// always the source of truth, the dashboard never invents numbers.
// ---------------------------------------------------------------------------

/** The vendor's own menu items + plan usage counts. `status` narrows the list. */
export async function fetchVendorMenu(
  status?: string
): Promise<VendorMenuResponse> {
  const token = await getServerAuthToken();
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return apiFetch<VendorMenuResponse>(`/api/v1/menu/vendor/me${query}`, {
    token,
  });
}

/** The vendor's own orders. `status` narrows the list (counts stay global). */
export async function fetchVendorOrders(
  status?: string
): Promise<VendorOrderResponse> {
  const token = await getServerAuthToken();
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return apiFetch<VendorOrderResponse>(`/api/v1/orders/vendor/me${query}`, {
    token,
  });
}

/** Current plan, usage and the plan catalog for the subscription page. */
export async function fetchSubscription(): Promise<SubscriptionResponse> {
  const token = await getServerAuthToken();
  return apiFetch<SubscriptionResponse>("/api/v1/subscription/me", { token });
}

/** Payment history — documents where this vendor was the payer. */
export async function fetchPayments(): Promise<PaymentListResponse> {
  const token = await getServerAuthToken();
  return apiFetch<PaymentListResponse>("/api/v1/subscription/payments", {
    token,
  });
}
