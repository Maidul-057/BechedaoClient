"use client";

import { Photo } from "@/components/ui/photo";
import { Stars } from "@/components/ui/stars";
import { EmptyState, PageHeader } from "@/components/ui/states";
import { qs } from "@/lib/api";
import { formatDate, sellerName } from "@/lib/format";
import type { Review } from "@/lib/types";
import { useFilters } from "@/lib/use-filters";
import { QueryPage } from "./query-page";

/** Reviews written by a buyer, or received by a seller. */
export function ReviewList({ scope, title, intro, empty }: { scope: "mine" | "received"; title: string; intro: string; empty: string }) {
  const { page, setPage } = useFilters();
  return (
    <>
      <PageHeader title={title}>{intro}</PageHeader>
      <QueryPage<Review> path={`/reviews/${scope}${qs({ page })}`} onPage={setPage} empty={<EmptyState title="No reviews yet">{empty}</EmptyState>}>
        {(reviews) => (
          <ul className="grid gap-4 xl:grid-cols-2">
            {reviews.map((review) => (
              <li key={review._id} className="panel flex gap-4 p-5">
                {review.order && (
                  <span className="relative size-18 shrink-0 overflow-hidden rounded-field bg-base-300">
                    <Photo src={review.order.image} alt="" sizes="72px" />
                  </span>
                )}
                <div className="min-w-0">
                  <p className="font-semibold">{review.order?.title}</p>
                  <p className="text-sm text-muted">
                    {scope === "mine" ? `Seller: ${sellerName(review.seller)}` : `Buyer: ${review.reviewer?.name ?? "Former member"}`},{" "}
                    {formatDate(review.createdAt)}
                  </p>
                  <div className="my-2">
                    <Stars rating={review.rating} />
                  </div>
                  <p>{review.comment}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </QueryPage>
    </>
  );
}
