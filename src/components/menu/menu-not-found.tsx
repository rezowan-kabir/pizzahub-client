import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { PizzaIcon } from "lucide-react";

// ---------------------------------------------------------------------------
// "Pizza not found" UI, shared by two entry points:
//
//   1. src/app/menu/[id]/not-found.tsx — notFound() thrown while rendering
//      (this is what a client-side navigation sees, because Proxy lets RSC
//      requests through so the router can render its own boundary).
//   2. src/app/menu/404/page.tsx — the Proxy rewrite target for full page
//      loads, which must carry a real HTTP 404 status (Proxy runs before the
//      response starts, so it is the only place Next 16 + Cache Components
//      can still produce one; see the "Status codes" note in loading.js).
//
// Keeping one component means both paths show identical markup.
// ---------------------------------------------------------------------------
export function MenuNotFound() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-4 px-4 py-20 text-center sm:px-6">
      <span
        className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary"
        aria-hidden="true"
      >
        <PizzaIcon className="size-6" />
      </span>
      <h1 className="font-heading text-3xl tracking-tight">Pizza not found</h1>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
        This pizza is either off the menu or doesn&apos;t exist. Only approved
        and active items are listed — try browsing the full menu instead.
      </p>
      <Link href="/menu" className={buttonVariants()}>
        Browse the menu
      </Link>
    </div>
  );
}
