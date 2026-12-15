import { Suspense } from "react";
import {
  MenuExplorer,
  MenuResultsFallback,
} from "@/components/menu/menu-explorer";

// Server-side filtering: the searchParams promise is handed to
// <MenuExplorer />, which unwraps it and forwards the normalized filters to
// the Express API — so /menu?search=…&category=…&sort=… is shareable and
// testable with plain HTTP requests.
//
// The <Suspense> boundary lives HERE (inside the page), not in a segment
// loading.tsx: a segment-level loading file would also wrap /menu/[id] and
// force its responses to stream with a 200 status even when notFound()
// fires. Inside the page, the boundary only affects this route.
export const instant = false;

interface MenuPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default function MenuPage({ searchParams }: MenuPageProps) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <header className="mb-8 space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
          Browse menu
        </p>
        <h1 className="font-heading text-4xl tracking-tight sm:text-5xl">
          The Menu
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          Every pizza below is approved and active on PizzaHub — search by
          name, filter by category or location, and sort by price.
        </p>
      </header>

      <Suspense fallback={<MenuResultsFallback />}>
        <MenuExplorer params={searchParams} />
      </Suspense>
    </div>
  );
}
