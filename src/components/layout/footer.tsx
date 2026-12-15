import Link from "next/link";
import { cacheLife } from "next/cache";
import { PizzaIcon } from "lucide-react";

// Next.js 16 forbids `new Date()` during prerender. The copyright year is
// stable, so cache it at build time (per Next docs: "stable annotations like
// the copyright year" — effectively never changes until the next year).
async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

// TODO(phase-4): Company/Support columns keep placeholder "#" hrefs until
// those routes exist. The Menu column links to the live browse page with
// pre-applied category filters.
const footerColumns = [
  {
    title: "Menu",
    links: [
      { label: "All pizzas", href: "/menu" },
      { label: "Classic", href: "/menu?category=Classic" },
      { label: "Signature", href: "/menu?category=Signature" },
      { label: "Dessert", href: "/menu?category=Dessert" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Our Story", href: "#" },
      { label: "Careers", href: "#" },
      { label: "Contact", href: "#" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Track order", href: "#" },
      { label: "FAQ", href: "#" },
      { label: "Privacy", href: "#" },
    ],
  },
];

export async function Footer() {
  const year = await getCurrentYear();

  return (
    <footer className="border-t border-border bg-muted/40">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:gap-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link
              href="/"
              className="flex items-center gap-2"
              aria-label="PizzaHub — home"
            >
              <span
                className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground"
                aria-hidden="true"
              >
                <PizzaIcon className="size-5" />
              </span>
              <span className="font-heading text-xl font-semibold tracking-tight">
                PizzaHub
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Artisan pizzas with 48-hour slow-fermented dough, wood-fired and
              delivered hot to your door.
            </p>
          </div>

          {/* Link columns */}
          {footerColumns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h3 className="text-sm font-semibold uppercase tracking-[0.1em] text-foreground">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col gap-2 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            © {year} PizzaHub. All rights reserved.
          </p>
          <p className="text-sm text-muted-foreground">
            Handcrafted with care.
          </p>
        </div>
      </div>
    </footer>
  );
}
