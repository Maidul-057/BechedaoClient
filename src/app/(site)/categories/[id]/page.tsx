"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Suspense, use } from "react";
import { ListingBrowser } from "@/components/listings/listing-browser";
import { ErrorState, Loading } from "@/components/ui/states";
import { publicApi } from "@/lib/api";
import type { Category } from "@/lib/types";

export default function CategoryPage({ params }: PageProps<"/categories/[id]">) {
  const { id } = use(params);
  const { data, error, refetch } = useQuery({
    queryKey: ["categories", id],
    queryFn: () => publicApi<Category>(`/categories/${id}`),
  });
  return (
    <div className="shell py-10">
      <Link href="/categories" className="link-quiet mb-4 inline-flex items-center gap-1.5 text-sm">
        <ArrowLeft className="size-4" aria-hidden /> All categories
      </Link>
      {error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !data ? (
        <Loading label="Loading category" />
      ) : (
        <>
          <h1 className="text-3xl">{data.name}</h1>
          <p className="mt-1.5 mb-6 text-muted">{data.description}</p>
          <Suspense fallback={<Loading label="Loading listings" />}>
            <ListingBrowser categoryId={id} />
          </Suspense>
        </>
      )}
    </div>
  );
}
