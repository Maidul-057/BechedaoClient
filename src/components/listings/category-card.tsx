import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import type { Category } from "@/lib/types";

export const CATEGORY_GRID = "grid gap-5 sm:grid-cols-2 lg:grid-cols-3";

export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      href={`/categories/${category._id}`}
      className="group panel flex h-full items-stretch overflow-hidden shadow-card transition-colors hover:border-primary"
    >
      <span className="relative w-32 shrink-0 overflow-hidden bg-base-300 sm:w-36">
        <Photo src={category.image} alt="" sizes="150px" className="transition-transform duration-500 group-hover:scale-105" />
      </span>
      <span className="flex min-h-36 flex-1 flex-col p-4">
        <span className="font-display text-xl font-bold group-hover:text-primary">{category.name}</span>
        <span className="mt-1 line-clamp-2 text-sm text-muted">{category.description}</span>
        <span className="mt-auto pt-2 text-sm font-semibold text-primary">
          {category.listingCount} {category.listingCount === 1 ? "item" : "items"}
        </span>
      </span>
    </Link>
  );
}

export function CategoryGridSkeleton() {
  return (
    <div className={CATEGORY_GRID} role="status" aria-label="Loading categories">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="skeleton h-36 rounded-box" />
      ))}
    </div>
  );
}
