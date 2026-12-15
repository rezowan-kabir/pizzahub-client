import type { ApiEnvelope, ApiFailure } from "@/types";
import { getAuthToken } from "@/lib/auth-token";

// ---------------------------------------------------------------------------
// Single communication layer between the Next.js frontend and the
// Express backend. All feature code must go through these helpers so
// base URL, credentials, envelope parsing and error shaping stay consistent.
// ---------------------------------------------------------------------------

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// Normalized error thrown for every failed (non-2xx) or malformed response.
export class ApiClientError extends Error {
  readonly status: number;
  readonly errors?: ApiFailure["errors"];

  constructor(message: string, status: number, errors?: ApiFailure["errors"]) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.errors = errors;
  }
}

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  /** JSON-serializable request body. Omit for GET/DELETE without a body. */
  body?: unknown;
  /**
   * Explicit JWT override. Present (even as `null`) → the browser token
   * cache is skipped entirely; `null` means "call unauthenticated".
   * Server components pass a cookie-forwarded token here, because the
   * browser-only getAuthToken() can never see cookies during SSR.
   * Omit the key (client components) for the normal session-token flow.
   */
  token?: string | null;
}

/**
 * Perform a request against the backend and unwrap the response envelope.
 * - Success: resolves with `data` from `{ success: true, data }`.
 * - Failure: throws `ApiClientError` carrying `message`, `status`, `errors`.
 * - Non-envelope payloads are returned as-is (defensive fallback).
 */
export async function apiFetch<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { body, headers, token: tokenOverride, ...rest } = options;

  // Better Auth JWT for the Express backend (null when signed out). Caller
  // headers spread last, so an explicit Authorization header still wins.
  const token =
    tokenOverride !== undefined ? tokenOverride : await getAuthToken();

  const response = await fetch(`${API_BASE_URL}${path}`, {
    // Dynamic API data must never be cached by the Next.js fetch cache.
    cache: "no-store",
    // Send/receive cookies for future cross-origin auth.
    credentials: "include",
    ...rest,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  return unwrap<T>(response, text);
}

/**
 * Multipart upload. FormData is passed through untouched — the browser
 * must set the `multipart/form-data` boundary itself, so no Content-Type
 * header is added here (unlike the JSON verbs above).
 */
export async function apiUpload<T>(
  path: string,
  formData: FormData,
  options: ApiRequestOptions = {}
): Promise<T> {
  // A stray JSON `body` in `options` is harmless: `body: formData` below is
  // spread after `...rest`, so the multipart body always wins.
  const { headers, token: tokenOverride, ...rest } = options;

  const token =
    tokenOverride !== undefined ? tokenOverride : await getAuthToken();

  const response = await fetch(`${API_BASE_URL}${path}`, {
    cache: "no-store",
    credentials: "include",
    ...rest,
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: formData,
  });

  return unwrap<T>(response, await response.text());
}

/** Shared envelope handling for both JSON and multipart responses. */
function unwrap<T>(response: Response, text: string): T {
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const failure = payload as ApiFailure | null;
    throw new ApiClientError(
      failure?.message || `Request failed with status ${response.status}`,
      response.status,
      failure?.errors
    );
  }

  const envelope = payload as ApiEnvelope<T> | null;
  if (envelope && typeof envelope === "object" && "success" in envelope) {
    if (envelope.success) return envelope.data;
    // Envelope says failure even with a 2xx status.
    throw new ApiClientError(envelope.message, response.status, envelope.errors);
  }

  // Fallback: endpoint not using the envelope.
  return payload as T;
}

// Convenience verbs — all share the behaviour above.
export const api = {
  get: <T>(path: string, options?: ApiRequestOptions) =>
    apiFetch<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiFetch<T>(path, { ...options, method: "POST", body }),
  put: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiFetch<T>(path, { ...options, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiFetch<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: ApiRequestOptions) =>
    apiFetch<T>(path, { ...options, method: "DELETE" }),
};
