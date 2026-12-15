import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { ImageGallery } from "@/components/menu/image-gallery";
import { OrderButton } from "@/components/menu/order-button";
import { MenuErrorState } from "@/components/menu/menu-states";
import { ApiClientError } from "@/lib/api";
import { fetchMenuDetail } from "@/lib/menu";
import { formatBdt } from "@/lib/format";
import type { MenuDetail } from "@/types/menu";
import {
  ChevronRightIcon,
  ClockIcon,
  LockIcon,
  MapPinIcon,
  PhoneIcon,
  MailIcon,
  StoreIcon,
} from "lucide-react";

// Private item details are resolved from the session cookie on every request
// (guests get `details: null` and a sign-in prompt instead).
export const instant = false;

interface MenuDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function MenuDetailPage({ params }: MenuDetailPageProps) {
  const { id } = await params;

  let item: MenuDetail | null = null;
  let errorMessage: string | null = null;
  try {
    item = (await fetchMenuDetail(id)).item;
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 404) {
      notFound();
    }
    errorMessage =
      error instanceof ApiClientError
        ? error.message
        : "We couldn't reach the PizzaHub API. Is the backend running?";
  }

  if (!item) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <MenuErrorState message={errorMessage ?? undefined} />
      </div>
    );
  }

  const details = item.details;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground"
      >
        <Link href="/menu" className="hover:text-foreground">
          Menu
        </Link>
        <ChevronRightIcon className="size-3.5" aria-hidden="true" />
        <span aria-current="page" className="text-foreground">
          {item.name}
        </span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Multiple images */}
        <ImageGallery images={item.images} name={item.name} />

        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">{item.category}</Badge>
              {item.featured && <Badge>Featured</Badge>}
            </div>
            <h1 className="font-heading text-3xl tracking-tight sm:text-4xl">
              {item.name}
            </h1>
            <p className="text-muted-foreground">{item.shortDescription}</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <MapPinIcon className="size-4" aria-hidden="true" />
              {item.location}
            </span>
            {item.prepTimeMinutes != null && (
              <span className="inline-flex items-center gap-1.5">
                <ClockIcon className="size-4" aria-hidden="true" />
                {item.prepTimeMinutes} min prep
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <StoreIcon className="size-4" aria-hidden="true" />
              {item.vendorName ?? "PizzaHub kitchen"}
            </span>
          </div>

          <p className="font-heading text-3xl text-primary">
            {formatBdt(item.price)}
          </p>

          {details ? (
            <div className="space-y-5">
              <section className="space-y-2">
                <h2 className="font-heading text-xl tracking-tight">
                  About this pizza
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {details.description}
                </p>
              </section>

              {details.ingredients.length > 0 && (
                <section className="space-y-2">
                  <h2 className="font-heading text-xl tracking-tight">
                    Ingredients
                  </h2>
                  <ul className="flex flex-wrap gap-2">
                    {details.ingredients.map((ingredient) => (
                      <li key={ingredient}>
                        <Badge variant="secondary">{ingredient}</Badge>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {details.allergens.length > 0 && (
                <section className="space-y-2">
                  <h2 className="font-heading text-xl tracking-tight">
                    Allergens
                  </h2>
                  <ul className="flex flex-wrap gap-2">
                    {details.allergens.map((allergen) => (
                      <li key={allergen}>
                        <Badge variant="outline">{allergen}</Badge>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <section className="space-y-2">
                <h2 className="font-heading text-xl tracking-tight">
                  Vendor information
                </h2>
                <div className="rounded-xl border border-border bg-card p-4 text-sm shadow-sm">
                  <p className="font-medium">{details.vendor.name}</p>
                  <div className="mt-2 space-y-1 text-muted-foreground">
                    {details.vendor.email && (
                      <p className="inline-flex items-center gap-1.5">
                        <MailIcon className="size-3.5" aria-hidden="true" />
                        {details.vendor.email}
                      </p>
                    )}
                    {details.vendor.phone && (
                      <p className="inline-flex items-center gap-1.5">
                        <PhoneIcon className="size-3.5" aria-hidden="true" />
                        {details.vendor.phone}
                      </p>
                    )}
                    {details.vendor.since && (
                      <p className="text-xs">
                        Serving Dhaka since {details.vendor.since}
                      </p>
                    )}
                  </div>
                </div>
              </section>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border bg-card p-4 text-sm text-muted-foreground">
              <p className="inline-flex items-start gap-2">
                <LockIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>
                  The full description, ingredients, allergens and vendor
                  contact are private — sign in to unlock them.
                </span>
              </p>
            </div>
          )}

          {/* Ordering rules come pre-resolved from the API (guest / admin /
              own-item states included). */}
          <OrderButton
            itemId={item.id}
            itemName={item.name}
            unitPrice={item.price}
            access={item.access}
          />
        </div>
      </div>
    </div>
  );
}
