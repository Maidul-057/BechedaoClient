"use client";

import { CategoryCard, CATEGORY_GRID, CategoryGridSkeleton } from "@/components/listings/category-card";
import { useCategories } from "@/components/listings/listing-browser";
import { EmptyState, ErrorState, PageHeader } from "@/components/ui/states";

export default function CategoriesPage() {
  const { data, error, refetch } = useCategories();
  return (
    <div className="shell py-10">
      <PageHeader title="Categories">Pick a shelf and start looking.</PageHeader>
      {error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !data ? (
        <CategoryGridSkeleton />
      ) : data.length === 0 ? (
        <EmptyState title="No categories yet" />
      ) : (
        <div className={CATEGORY_GRID}>
          {data.map((category) => (
            <CategoryCard key={category._id} category={category} />
          ))}
        </div>
      )}
    </div>
  );
}
