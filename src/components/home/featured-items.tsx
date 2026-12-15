import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { MenuCard } from "@/components/menu/menu-card";
import type { MenuListItem } from "@/types/menu";

// ---------------------------------------------------------------------------
// Featured Menu Items — real approved+active items from GET /api/v1/menu
// (featured=true). The home page passes up to 6 items fetched server-side.
// ---------------------------------------------------------------------------

export function FeaturedItems({ items }: { items: MenuListItem[] }) {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            House favourites
          </p>
          <h2 className="font-heading text-3xl tracking-tight sm:text-4xl">
            Featured Menu Items
          </h2>
          <p className="max-w-xl text-sm text-muted-foreground sm:text-base">
            The pies our customers keep coming back for — pulled straight from
            the menu of approved kitchen partners.
          </p>
        </div>
        <Link
          href="/menu"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          View full menu
          <ArrowRightIcon className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <MenuCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
