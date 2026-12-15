import { cookies } from "next/headers";
import { apiFetch } from "@/lib/api";
import type {
  MenuListResponse,
  MenuDetailResponse,
  MenuQuery,
  MenuSort,
} from "@/types/menu";

// ---------------------------------------------------------------------------
// Server-side data access for the public menu pages.
//
// All fetches go through the shared apiFetch layer (envelope parsing, error
// shaping) with an explicit `token`, because getAuthToken() is browser-only:
// during SSR we exchange the incoming Better Auth session cookie for a JWT
// ourselves and forward it to Express so private item details can render on
// the first byte.
// ---------------------------------------------------------------------------

const TOKEN_URL = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/auth/token`;

/**
 * Exchange the incoming request's session cookie for an Express JWT.
 * Returns null for guests (or if the exchange fails) — the API then simply
 * answers with the public/guest view.
 */
export async function getServerAuthToken(): Promise<string | null> {
  try {
    const store = await cookies();
    const cookieHeader = store.toString();
    if (!cookieHeader) return null;

    const response = await fetch(TOKEN_URL, {
      headers: { cookie: cookieHeader },
      cache: "no-store",
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as { token?: string };
    return payload?.token ?? null;
  } catch {
    return null;
  }
}

const SORT_KEYS: MenuSort[] = ["default", "price-asc", "price-desc"];

/** Build the query string for GET /api/v1/menu from normalized filters. */
function buildMenuQueryString(query: MenuQuery & { featured?: boolean; limit?: number }): string {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.category) params.set("category", query.category);
  if (query.location) params.set("location", query.location);
  if (query.sort && SORT_KEYS.includes(query.sort) && query.sort !== "default") {
    params.set("sort", query.sort);
  }
  if (query.featured) params.set("featured", "true");
  if (query.limit) params.set("limit", String(query.limit));
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

/** Fetch the (public) menu list with filters. Throws ApiClientError on failure. */
export async function fetchMenuList(
  query: MenuQuery & { featured?: boolean; limit?: number } = {}
): Promise<MenuListResponse> {
  return apiFetch<MenuListResponse>(
    `/api/v1/menu${buildMenuQueryString(query)}`,
    { token: null }
  );
}

/**
 * Fetch one item's detail. The cookie-forwarded JWT makes private fields
 * render server-side for signed-in callers; guests get `details: null`.
 * Throws ApiClientError — 404 means the item is missing or hidden.
 */
export async function fetchMenuDetail(id: string): Promise<MenuDetailResponse> {
  const token = await getServerAuthToken();
  return apiFetch<MenuDetailResponse>(`/api/v1/menu/${encodeURIComponent(id)}`, {
    token,
  });
}
