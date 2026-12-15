import { MenuNotFound } from "@/components/menu/menu-not-found";

// ---------------------------------------------------------------------------
// Internal rewrite target for src/proxy.ts.
//
// When a full page load asks for a pizza that isn't on the menu, Proxy
// rewrites the URL to this route while keeping the original address in the
// browser — but with status 404 instead of 200. It renders exactly the same
// UI as src/app/menu/[id]/not-found.tsx, so a direct load and a client-side
// navigation look identical.
//
// It is a static route (no request data), which also means it never
// re-enters the Proxy check for /menu/:id in a loop.
// ---------------------------------------------------------------------------
export default function Menu404Page() {
  return <MenuNotFound />;
}
