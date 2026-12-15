import { MenuNotFound } from "@/components/menu/menu-not-found";

// ---------------------------------------------------------------------------
// 404 UI for /menu/[id], rendered when notFound() fires — missing ids,
// unapproved or deactivated items all land here. This covers rendering that
// happens AFTER the response has started (client-side navigations, streamed
// content); full page loads are intercepted earlier by src/proxy.ts so they
// can carry a real HTTP 404 status. Both paths render the same component.
// ---------------------------------------------------------------------------
export default function MenuNotFoundBoundary() {
  return <MenuNotFound />;
}
