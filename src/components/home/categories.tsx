import Link from "next/link";
import {
  CookieIcon,
  FlameIcon,
  LeafIcon,
  PizzaIcon,
  SparklesIcon,
  WheatIcon,
  type LucideIcon,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Pizza Categories — category names come from the API (distinct values of
// the visible menu), so this section can never drift from the real data.
// ---------------------------------------------------------------------------

interface CategoryStyle {
  icon: LucideIcon;
  caption: string;
}

const CATEGORY_STYLES: Record<string, CategoryStyle> = {
  Classic: { icon: PizzaIcon, caption: "Timeless tomato, mozzarella & basil" },
  Meat: { icon: FlameIcon, caption: "Pepperoni, sausage & smoky chicken" },
  Veggie: { icon: LeafIcon, caption: "Garden toppings, meat-free" },
  White: { icon: WheatIcon, caption: "Creamy bases, no tomato" },
  Signature: { icon: SparklesIcon, caption: "Chef's bold creations" },
  Dessert: { icon: CookieIcon, caption: "Sweet ways to finish" },
};

const FALLBACK_STYLE: CategoryStyle = {
  icon: PizzaIcon,
  caption: "Handmade with our 48-hour dough",
};

export function PizzaCategories({ categories }: { categories: string[] }) {
  if (categories.length === 0) return null;

  return (
    <section className="border-y border-border bg-muted/40">
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-8 space-y-1.5">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Find your style
          </p>
          <h2 className="font-heading text-3xl tracking-tight sm:text-4xl">
            Pizza Categories
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const style = CATEGORY_STYLES[category] ?? FALLBACK_STYLE;
            const Icon = style.icon;
            return (
              <Link
                key={category}
                href={`/menu?category=${encodeURIComponent(category)}`}
                className="group flex items-start gap-4 rounded-xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary/40 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block font-heading text-lg tracking-tight">
                    {category}
                  </span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">
                    {style.caption}
                  </span>
                  <span className="mt-2 block text-sm font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                    Browse {category} →
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
