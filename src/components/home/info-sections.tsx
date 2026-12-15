import Link from "next/link";
import {
  BadgeCheckIcon,
  ChefHatIcon,
  MapPinIcon,
  TimerIcon,
  ArrowRightIcon,
  ShoppingBagIcon,
  PackageCheckIcon,
  HeartIcon,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Static marketing sections: "Why Choose PizzaHub" + "How PizzaHub Works".
// ---------------------------------------------------------------------------

const REASONS = [
  {
    icon: ChefHatIcon,
    title: "48-hour dough",
    text: "Every base ferments for two days, so it's light, blistered and easy to digest.",
  },
  {
    icon: BadgeCheckIcon,
    title: "Approved kitchens only",
    text: "Every vendor on PizzaHub is vetted and every item is approved before it reaches you.",
  },
  {
    icon: TimerIcon,
    title: "Oven to door in 30",
    text: "Pizzas leave the wood-fired oven and travel in insulated bags — still crackling.",
  },
  {
    icon: MapPinIcon,
    title: "Six Dhaka hubs",
    text: "Dhanmondi, Gulshan, Banani, Uttara, Mirpur and Bashundhara — there's a kitchen near you.",
  },
];

const STEPS = [
  {
    icon: ShoppingBagIcon,
    step: "01",
    title: "Browse the menu",
    text: "Search by name, filter by category and location, sort by price.",
  },
  {
    icon: PackageCheckIcon,
    step: "02",
    title: "Place your order",
    text: "Sign in and hit Order Now — your kitchen starts stretching the dough.",
  },
  {
    icon: HeartIcon,
    step: "03",
    title: "Enjoy it hot",
    text: "Track it to your door and devour it while the cheese still pulls.",
  },
];

export function WhyChoose() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
      <div className="mb-8 space-y-1.5">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
          Why PizzaHub
        </p>
        <h2 className="font-heading text-3xl tracking-tight sm:text-4xl">
          Why Choose PizzaHub
        </h2>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {REASONS.map((reason) => {
          const Icon = reason.icon;
          return (
            <div
              key={reason.title}
              className="rounded-xl border border-border bg-card p-5 shadow-sm"
            >
              <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-heading text-lg tracking-tight">
                {reason.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {reason.text}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section className="border-t border-border bg-muted/40">
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Three simple steps
            </p>
            <h2 className="font-heading text-3xl tracking-tight sm:text-4xl">
              How PizzaHub Works
            </h2>
          </div>
          <Link
            href="/menu"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            Start browsing
            <ArrowRightIcon className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <ol className="grid gap-5 sm:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <li
                key={step.step}
                className="relative rounded-xl border border-border bg-card p-5 shadow-sm"
              >
                <span className="font-heading text-3xl text-primary/30">
                  {step.step}
                </span>
                <span className="mt-3 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-3 font-heading text-lg tracking-tight">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {step.text}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
