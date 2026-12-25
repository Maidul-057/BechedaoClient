"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { SlidersHorizontal } from "lucide-react";
import { useState, type FormEvent } from "react";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { Pagination } from "@/components/ui/pagination";
import { publicApi, qs } from "@/lib/api";
import { CONDITIONS } from "@/lib/format";
import type { Category, Listing, Page } from "@/lib/types";
import { useFilters } from "@/lib/use-filters";
import { ListingCard, ListingGridSkeleton } from "./listing-card";

const PAGE_GRID = "grid gap-5 sm:grid-cols-2 xl:grid-cols-3";
const CITIES = ["Dhaka", "Chattogram", "Sylhet", "Khulna", "Rajshahi", "Barishal", "Rangpur", "Mymensingh"];

export function useCategories() {
  return useQuery({ queryKey: ["categories"], queryFn: () => publicApi<Category[]>("/categories") });
}

/** Search results with filters. Every filter runs in MongoDB, not on data already loaded here. */
export function ListingBrowser({ categoryId }: { categoryId?: string }) {
  const { values, page, set, setPage, clear } = useFilters("search", "category", "condition", "minPrice", "maxPrice", "location", "sort");
  const { data: categories } = useCategories();
  const [showFilters, setShowFilters] = useState(false);

  const query = qs({ ...values, category: categoryId ?? values.category, page, limit: 9 });
  const { data, error, refetch, isPlaceholderData } = useQuery({
    queryKey: ["listings", query],
    queryFn: () => publicApi<Page<Listing>>(`/listings${query}`),
    placeholderData: keepPreviousData,
  });

  const conditions = values.condition ? values.condition.split(",") : [];
  const activeCount = [!categoryId && values.category, values.condition, values.minPrice || values.maxPrice, values.location].filter(Boolean).length;

  function applyText(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    let [minPrice, maxPrice] = [text("minPrice"), text("maxPrice")];
    if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) [minPrice, maxPrice] = [maxPrice, minPrice];
    set({ search: text("search"), location: text("location"), minPrice, maxPrice });
    setShowFilters(false);
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[17rem_1fr]">
      <div className="lg:sticky lg:top-22">
        <button
          type="button"
          className="btn w-full border-base-300 bg-base-100 lg:hidden"
          aria-expanded={showFilters}
          onClick={() => setShowFilters(!showFilters)}
        >
          <SlidersHorizontal className="size-4" aria-hidden /> Filters {activeCount > 0 && `(${activeCount})`}
        </button>
        {/* The key resets the text boxes when the URL changes from elsewhere, such as the navbar search. */}
        <form
          key={[values.search, values.location, values.minPrice, values.maxPrice].join("|")}
          onSubmit={applyText}
          className={`panel mt-3 space-y-5 p-5 lg:mt-0 lg:block ${showFilters ? "" : "hidden"}`}
          aria-label="Filter listings"
        >
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Search</span>
            <input name="search" type="search" defaultValue={values.search} placeholder="iPhone, sofa, bicycle" className="input w-full" maxLength={100} />
          </label>
          {!categoryId && (
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Category</span>
              <select className="select w-full" value={values.category} onChange={(event) => set({ category: event.target.value })}>
                <option value="">All categories</option>
                {categories?.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <fieldset>
            <legend className="mb-1.5 text-sm font-semibold">Condition</legend>
            <div className="space-y-2">
              {CONDITIONS.map(({ value, label }) => (
                <label key={value} className="flex cursor-pointer items-center gap-2.5">
                  <input
                    type="checkbox"
                    className="checkbox checkbox-primary checkbox-sm"
                    checked={conditions.includes(value)}
                    onChange={(event) =>
                      set({
                        condition: (event.target.checked ? [...conditions, value] : conditions.filter((item) => item !== value)).join(","),
                      })
                    }
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-1.5 text-sm font-semibold">Price (৳)</legend>
            <div className="flex items-center gap-2">
              <input name="minPrice" type="number" min={0} defaultValue={values.minPrice} placeholder="Min" aria-label="Lowest price" className="input w-full" />
              <span className="text-muted">to</span>
              <input name="maxPrice" type="number" min={0} defaultValue={values.maxPrice} placeholder="Max" aria-label="Highest price" className="input w-full" />
            </div>
          </fieldset>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Location</span>
            <input name="location" defaultValue={values.location} placeholder="Dhaka or Mirpur" list="cities" className="input w-full" maxLength={80} />
            <datalist id="cities">
              {CITIES.map((city) => (
                <option key={city} value={city} />
              ))}
            </datalist>
          </label>
          <div className="flex gap-2">
            <button type="submit" className="btn btn-primary flex-1">
              Apply
            </button>
            <button type="button" className="btn btn-ghost" onClick={clear}>
              Clear
            </button>
          </div>
        </form>
      </div>

      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-muted" aria-live="polite">
            {data ? `${data.total} ${data.total === 1 ? "item" : "items"} found` : "Searching"}
            {values.search && (
              <>
                {" for "}
                <strong className="text-base-content">“{values.search}”</strong>
              </>
            )}
          </p>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted">Sort by</span>
            <select className="select w-auto" value={values.sort || "newest"} onChange={(event) => set({ sort: event.target.value })}>
              <option value="newest">Newest</option>
              <option value="popular">Most popular</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </label>
        </div>

        {error ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : !data ? (
          <ListingGridSkeleton count={6} className={PAGE_GRID} />
        ) : data.items.length === 0 ? (
          <EmptyState
            title="No matching listings"
            action={
              <button type="button" className="btn btn-primary" onClick={clear}>
                Clear all filters
              </button>
            }
          >
            Try fewer words, a wider price range or a nearby city.
          </EmptyState>
        ) : (
          <>
            <div className={`${PAGE_GRID} transition-opacity ${isPlaceholderData ? "opacity-50" : ""}`} aria-busy={isPlaceholderData}>
              {data.items.map((listing) => (
                <ListingCard key={listing._id} listing={listing} />
              ))}
            </div>
            <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
