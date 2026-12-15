import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonCard } from "@/components/shared/skeletons";
import { MenuToolbar } from "@/components/menu/menu-toolbar";
import { MenuCard } from "@/components/menu/menu-card";
import { MenuEmptyState, MenuErrorState } from "@/components/menu/menu-states";
import { ApiClientError } from "@/lib/api";
import { fetchMenuList } from "@/lib/menu";
import type { MenuQuery, MenuListResponse } from "@/types/menu";

// ---------------------------------------------------------------------------
// The interactive part of /menu — searchParams are awaited HERE, inside a
// <Suspense> boundary in the page, so:
//
//   1. /menu keeps its Partial Prerender shell (header + fallback stream
//      instantly, toolbar + grid fill in), and
//   2. the menu SEGMENT has no loading.tsx, which matters for /menu/[id]:
//      with no boundary anywhere above that page, notFound() runs BEFORE the
//      response starts — a true HTTP 404 instead of a streamed 200.
// ---------------------------------------------------------------------------

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function normalizeSort(value: string): MenuQuery["sort"] {
  if (value === "price-asc" || value === "price-desc") return value;
  if (value === "default") return "default";
  return undefined;
}

function readQuery(
  params: Record<string, string | string[] | undefined>
): MenuQuery {
  return {
    search: first(params.search) || undefined,
    category: first(params.category) || undefined,
    location: first(params.location) || undefined,
    sort: normalizeSort(first(params.sort)),
  };
}

interface MenuExplorerProps {
  /** The page's `searchParams` promise — unwrapped here, not in the page. */
  params: Promise<Record<string, string | string[] | undefined>>;
}

export async function MenuExplorer({ params }: MenuExplorerProps) {
  const query = readQuery(await params);

  let data: MenuListResponse | null = null;
  let errorMessage: string | null = null;
  try {
    data = await fetchMenuList(query);
  } catch (error) {
    errorMessage =
      error instanceof ApiClientError
        ? error.message
        : "We couldn't reach the PizzaHub API. Is the backend running?";
  }

  const activeFilterCount = [
    query.search,
    query.category,
    query.location,
    query.sort && query.sort !== "default" ? query.sort : undefined,
  ].filter(Boolean).length;

  // meta.total counts everything matching the content filters (ignoring
  // limit), so filtered views report "N found" while the default view shows
  // the full "Showing X of Y" span.
  const contentFiltered = Boolean(
    query.search || query.category || query.location
  );

  return (
    <>
      <MenuToolbar
        initial={query}
        categories={data?.categories ?? []}
        locations={data?.locations ?? []}
      />

      {data && (
        <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">
          {contentFiltered
            ? `${data.meta.total} pizza${data.meta.total === 1 ? "" : "s"} found`
            : `Showing ${data.meta.count} of ${data.meta.total} pizzas`}
          {activeFilterCount > 0
            ? ` (${activeFilterCount} filter${activeFilterCount > 1 ? "s" : ""} applied)`
            : ""}
        </p>
      )}

      <div className="mt-6">
        {errorMessage ? (
          <MenuErrorState message={errorMessage} />
        ) : data && data.items.length === 0 ? (
          <MenuEmptyState
            description={
              query.search
                ? `Nothing on the menu matches “${query.search}”. Try another name or clear the filters.`
                : undefined
            }
          />
        ) : data ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((item) => (
              <MenuCard key={item.id} item={item} />
            ))}
          </div>
        ) : null}
      </div>
    </>
  );
}

/** Prerendered shell for the Suspense boundary around <MenuExplorer />. */
export function MenuResultsFallback() {
  return (
    <div aria-hidden="true">
      <Skeleton className="h-12 w-full rounded-xl" />
      <p className="mt-4 h-4 w-40" />
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    </div>
  );
}
