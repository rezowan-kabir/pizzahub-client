// ---------------------------------------------------------------------------
// Bridges Better Auth sessions to the Express backend:
//
// 1. The browser holds only an httpOnly session cookie (Better Auth).
// 2. This helper exchanges that cookie for a short-lived JWT via Better Auth's
//    `GET /api/auth/token` endpoint (jwt plugin).
// 3. src/lib/api.ts attaches it as `Authorization: Bearer <jwt>` so Express
//    can verify signature + issuer + audience with its `verifyToken` middleware.
//
// Tokens live 15 minutes (see jwt plugin config in auth.ts); we cache one at
// a time and refresh it a minute before expiry.
// ---------------------------------------------------------------------------

const TOKEN_URL = () =>
  `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/auth/token`;

const REFRESH_MARGIN_MS = 60_000;

let cached: { token: string; expiresAt: number } | null = null;
let retryAfterMs = 0; // cooldown after a failed token fetch (signed out)

/** Read `exp` from a JWT payload without verifying (cache bookkeeping only). */
function readExp(token: string): number | null {
  try {
    const segment = token.split(".")[1] ?? "";
    const base64 = segment.replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const payload = JSON.parse(new TextDecoder().decode(bytes));
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

/**
 * Returns a valid JWT for the current session, or null when the user is not
 * signed in (or the token endpoint fails). Never throws — API calls simply
 * proceed unauthenticated and the backend answers 401.
 */
export async function getAuthToken(): Promise<string | null> {
  if (cached && cached.expiresAt - REFRESH_MARGIN_MS > Date.now()) {
    return cached.token;
  }
  if (Date.now() < retryAfterMs) return null;
  try {
    const response = await fetch(TOKEN_URL(), { credentials: "include" });
    if (!response.ok) {
      cached = null;
      retryAfterMs = Date.now() + 15_000; // signed out — retry shortly
      return null;
    }
    const payload = (await response.json()) as { token?: string };
    if (!payload?.token) {
      cached = null;
      retryAfterMs = Date.now() + 15_000;
      return null;
    }
    retryAfterMs = 0;
    cached = {
      token: payload.token,
      expiresAt: readExp(payload.token) ?? Date.now() + 14 * 60_000,
    };
    return cached.token;
  } catch {
    cached = null;
    retryAfterMs = Date.now() + 15_000;
    return null;
  }
}

/** Drop the cached token (called on sign-in/sign-out). */
export function clearAuthToken(): void {
  cached = null;
  retryAfterMs = 0;
}
