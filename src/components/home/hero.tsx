import Link from "next/link";
import Image from "next/image";
import { buttonVariants } from "@/components/ui/button";
import { ArrowRightIcon, FlameIcon } from "lucide-react";

// ---------------------------------------------------------------------------
// Premium pizza hero — static marketing copy over a verified real photograph
// (Unsplash CDN, allowed via images.remotePatterns in next.config.ts).
// ---------------------------------------------------------------------------

const HERO_IMAGE = "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1600&q=75&fm=jpg";

const HERO_FACTS = [
  { value: "48h", label: "Slow-fermented dough" },
  { value: "900°C", label: "Wood-fired oven" },
  { value: "30 min", label: "Average delivery" },
];

export function Hero() {
  return (
    <section className="border-b border-border bg-card">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-20">
        <div className="space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            <FlameIcon className="size-3.5 text-primary" aria-hidden="true" />
            Dhaka&apos;s artisan pizzeria
          </p>

          <h1 className="font-heading text-4xl leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Wood-fired pizza,
            <br />
            <span className="text-primary">crafted daily.</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            48-hour slow-fermented dough, San Marzano tomato and farm-fresh
            toppings — hand-stretched and blistered in a 900°C oven, then
            delivered hot from our partner kitchens across Dhaka.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/menu"
              className={buttonVariants({ size: "lg" })}
            >
              Explore Menu
              <ArrowRightIcon className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/menu?sort=price-asc"
              className={buttonVariants({ size: "lg", variant: "outline" })}
            >
              Browse by price
            </Link>
          </div>

          <dl className="grid max-w-lg grid-cols-3 gap-4 border-t border-border pt-6">
            {HERO_FACTS.map((fact) => (
              <div key={fact.value}>
                <dt className="font-heading text-2xl tracking-tight">
                  {fact.value}
                </dt>
                <dd className="mt-1 text-xs text-muted-foreground">
                  {fact.label}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border lg:aspect-[5/4]">
          <Image
            src={HERO_IMAGE}
            alt="Freshly baked pizza with melted cheese and basil"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
