"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { SearchIcon, XIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { MenuQuery, MenuSort } from "@/types/menu";

// ---------------------------------------------------------------------------
// Browse-menu toolbar. Filters live in the URL (?search=&category=&location=
// &sort=) so every state is shareable and the server component refetches from
// the Express API on each navigation — no client-side data copy.
// ---------------------------------------------------------------------------

/** Sentinel Select value meaning "no filter". */
const ALL = "__all__";

const SORT_LABELS: Record<MenuSort, string> = {
  default: "Default (A–Z)",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
};

function isSort(value: string): value is MenuSort {
  return value === "default" || value === "price-asc" || value === "price-desc";
}

interface MenuToolbarProps {
  initial: MenuQuery;
  categories: string[];
  locations: string[];
}

export function MenuToolbar({ initial, categories, locations }: MenuToolbarProps) {
  const router = useRouter();
  const [search, setSearch] = React.useState(initial.search ?? "");

  // Debounced search → URL. `initial` updates after the server responds, so
  // the guard below prevents a redundant navigation loop.
  React.useEffect(() => {
    const value = search.trim();
    if (value === (initial.search ?? "")) return;
    const timer = setTimeout(() => {
      navigate({ ...initial, search: value || undefined });
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, initial.search]);

  function navigate(next: MenuQuery) {
    const params = new URLSearchParams();
    if (next.search) params.set("search", next.search);
    if (next.category) params.set("category", next.category);
    if (next.location) params.set("location", next.location);
    if (next.sort && next.sort !== "default") params.set("sort", next.sort);
    const qs = params.toString();
    router.push(`/menu${qs ? `?${qs}` : ""}`, { scroll: false });
  }

  const hasFilters = Boolean(
    initial.search || initial.category || initial.location ||
    (initial.sort && initial.sort !== "default")
  );

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3 shadow-sm sm:flex-row sm:flex-wrap sm:items-center">
      {/* Search by item name */}
      <div className="relative min-w-0 flex-1 sm:min-w-56">
        <SearchIcon
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by pizza name…"
          aria-label="Search menu by name"
          className="pl-9"
        />
      </div>

      {/* Category filter */}
      <Select
        value={initial.category ?? ALL}
        onValueChange={(value) =>
          navigate({
            ...initial,
            category: value && value !== ALL ? value : undefined,
          })
        }
      >
        <SelectTrigger aria-label="Filter by category" className="w-full sm:w-44">
          <SelectValue placeholder="Category" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All categories</SelectItem>
          {categories.map((category) => (
            <SelectItem key={category} value={category}>
              {category}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Location filter */}
      <Select
        value={initial.location ?? ALL}
        onValueChange={(value) =>
          navigate({
            ...initial,
            location: value && value !== ALL ? value : undefined,
          })
        }
      >
        <SelectTrigger aria-label="Filter by location" className="w-full sm:w-44">
          <SelectValue placeholder="Location" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All locations</SelectItem>
          {locations.map((location) => (
            <SelectItem key={location} value={location}>
              {location}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Price sorting */}
      <Select
        value={isSort(initial.sort ?? "default") ? (initial.sort ?? "default") : "default"}
        onValueChange={(value) =>
          navigate({
            ...initial,
            sort: value !== null && isSort(value) ? value : "default",
          })
        }
      >
        <SelectTrigger aria-label="Sort by price" className="w-full sm:w-52">
          <SelectValue placeholder="Sort" />
        </SelectTrigger>
        <SelectContent>
          {(Object.keys(SORT_LABELS) as MenuSort[]).map((sort) => (
            <SelectItem key={sort} value={sort}>
              {SORT_LABELS[sort]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {hasFilters && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            setSearch("");
            navigate({});
          }}
          aria-label="Clear all filters"
        >
          <XIcon className="size-4" aria-hidden="true" />
          Clear
        </Button>
      )}
    </div>
  );
}
