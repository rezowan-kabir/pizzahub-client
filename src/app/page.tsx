import { Hero } from "@/components/home/hero";
import { FeaturedItems } from "@/components/home/featured-items";
import { PizzaCategories } from "@/components/home/categories";
import { HowItWorks, WhyChoose } from "@/components/home/info-sections";
import { MenuErrorState } from "@/components/menu/menu-states";
import { ApiClientError } from "@/lib/api";
import { fetchMenuList } from "@/lib/menu";
import type { MenuListItem } from "@/types/menu";

// Featured menu data is fetched from the Express API on every request —
// the section can't render instantly, so navigations into this route are
// declared as not-expected-to-be-instant (same pattern as /dashboard).
export const instant = false;

const FEATURED_LIMIT = 6;

export default async function HomePage() {
  let featured: MenuListItem[] = [];
  let categories: string[] = [];
  let errorMessage: string | null = null;

  try {
    const list = await fetchMenuList({ featured: true, limit: FEATURED_LIMIT });
    featured = list.items;
    categories = list.categories;
  } catch (error) {
    errorMessage =
      error instanceof ApiClientError
        ? error.message
        : "We couldn't reach the PizzaHub API. Is the backend running?";
  }

  return (
    <>
      <Hero />

      {errorMessage ? (
        <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="mb-6 font-heading text-3xl tracking-tight">
            Featured Menu Items
          </h2>
          <MenuErrorState message={errorMessage} />
        </section>
      ) : (
        <FeaturedItems items={featured} />
      )}

      {!errorMessage && <PizzaCategories categories={categories} />}
      <WhyChoose />
      <HowItWorks />
    </>
  );
}
