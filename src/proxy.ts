import { NextResponse, type NextRequest } from "next/server";

// ---------------------------------------------------------------------------
// Proxy: runs BEFORE /menu/[id] renders.
//
// Why this exists: with `cacheComponents` enabled, Next.js streams the
// prerendered shell before the page component runs, so a request-time
// notFound() inside the page can only ever produce a soft 404 — HTTP 200 plus
// a `noindex` tag. The framework docs ("Status codes", loading.js reference)
// state this outright and recommend running the existence check here instead,
// "before streaming starts", which is the only place a real 404 can still be
// returned.
//
// The rule mirrors src/app/menu/[id]/page.tsx exactly: the page calls
// notFound() when the API answers 404, so Proxy does too. Anything else
// (backend down, 5xx) fails open and lets the page render its error state
// rather than lying with a 404.
// ---------------------------------------------------------------------------

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const OBJECT_ID = /^[0-9a-f]{24}$/i;

// Static segment only: matches /menu/<one-segment>, never /menu itself.
export const config = {
  matcher: "/menu/:id",
};

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Never re-check our own fallback route — the self-fetch in notFound()
  // below would otherwise loop back into this check.
  if (pathname === "/menu/404") return NextResponse.next();

  // Deliberately no "is this an RSC request?" branch: Next strips the flight
  // headers (`rsc`, `next-router-state-tree`, `next-router-prefetch`) before
  // Proxy ever sees them (see the note in the proxy.js reference), so the
  // distinction cannot be made here — and does not need to be. If a client
  // navigation fetches a missing item and gets HTML (or any non-2xx) back
  // instead of a flight payload, the router falls back to a full page
  // navigation, which returns through this Proxy as a document load and
  // receives the same 404 page. Both request kinds stay aligned.

  const id = pathname.slice("/menu/".length);

  // Malformed ids never reach the API — answer immediately.
  if (!OBJECT_ID.test(id)) return notFound(request);

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/menu/${id}`, {
      headers: { accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (response.status === 404) return notFound(request);
  } catch {
    // Backend unreachable or slow: fail open so the page shows its own
    // error state instead of a misleading 404.
  }

  return NextResponse.next();
}

// ---------------------------------------------------------------------------
// Serve the shared "Pizza not found" UI with a genuine 404 status.
//
// A plain NextResponse.rewrite() cannot do this: Next routes to the rewrite
// target and the target's own status (200) wins — the `status` passed to
// rewrite() is discarded. What IS honoured is a direct response, which the
// router returns as-is with `statusCode: middlewareRes.status` (see the
// `x-middleware-refresh` branch in resolve-routes.js).
//
// So we fetch the not-found route ourselves and hand back its HTML with the
// status attached. The self-request re-enters this Proxy, but the
// pathname guard above passes it straight through, so there is no loop.
// Failing any of this falls open to a soft 404 rather than an empty body.
// ---------------------------------------------------------------------------
async function notFound(request: NextRequest): Promise<NextResponse> {
  try {
    const upstream = await fetch(new URL("/menu/404", request.nextUrl), {
      headers: { accept: "text/html" },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!upstream.ok) throw new Error(`unexpected ${upstream.status}`);

    return new NextResponse(await upstream.text(), {
      status: 404,
      headers: {
        "content-type": "text/html; charset=utf-8",
        // Real 404 now, but keep the URL out of search results anyway.
        "x-robots-tag": "noindex",
        "cache-control":
          "private, no-cache, no-store, max-age=0, must-revalidate",
      },
    });
  } catch {
    // Could not render the fallback: let the page produce its own
    // not-found UI (soft 404) instead of returning a broken response.
    return NextResponse.next();
  }
}
