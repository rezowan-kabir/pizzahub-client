import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { ClockIcon, MapPinIcon } from "lucide-react";
import { formatBdt } from "@/lib/format";
import type { MenuListItem } from "@/types/menu";

// ---------------------------------------------------------------------------
// Menu item card — server component used by the home (featured) grid and
// the browse page. The whole card links to the item detail page.
// ---------------------------------------------------------------------------

const IMAGE_SIZES = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw";

export function MenuCard({ item }: { item: MenuListItem }) {
  return (
    <Link
      href={`/menu/${item.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        {item.image && (
          <Image
            src={item.image}
            alt={item.name}
            fill
            sizes={IMAGE_SIZES}
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        )}
        {item.featured && (
          <Badge className="absolute top-3 left-3 shadow-sm">
            Featured
          </Badge>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-heading text-lg leading-tight tracking-tight">
            {item.name}
          </h3>
          <span className="shrink-0 font-heading text-lg text-primary">
            {formatBdt(item.price)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <Badge variant="outline">{item.category}</Badge>
          <span className="inline-flex items-center gap-1">
            <MapPinIcon className="size-3" aria-hidden="true" />
            {item.location}
          </span>
          {item.prepTimeMinutes != null && (
            <span className="inline-flex items-center gap-1">
              <ClockIcon className="size-3" aria-hidden="true" />
              {item.prepTimeMinutes} min
            </span>
          )}
        </div>

        <p className="line-clamp-2 text-sm text-muted-foreground">
          {item.shortDescription}
        </p>

        <span className="mt-auto pt-1 text-sm font-medium text-primary underline-offset-4 group-hover:underline">
          View details →
        </span>
      </div>
    </Link>
  );
}
