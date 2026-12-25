"use client";

import Link from "next/link";
import { ListingCard } from "@/components/listings/listing-card";
import { EmptyState, PageHeader } from "@/components/ui/states";
import { qs } from "@/lib/api";
import type { Listing } from "@/lib/types";
import { useFilters } from "@/lib/use-filters";
import { QueryPage } from "./query-page";

export function Wishlist() {
  const { page, setPage } = useFilters();
  return (
    <>
      <PageHeader title="Wishlist">Saved items. We will notify you when a price drops.</PageHeader>
      <QueryPage<Listing>
        path={`/users/me/wishlist${qs({ page })}`}
        onPage={setPage}
        empty={
          <EmptyState
            title="Nothing saved yet"
            action={
              <Link href="/listings" className="btn btn-primary">
                Explore Listings
              </Link>
            }
          >
            Tap the heart on any listing to keep it here. Sold items leave the list on their own.
          </EmptyState>
        }
      >
        {(listings) => (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {listings.map((listing) => (
              <ListingCard key={listing._id} listing={listing} />
            ))}
          </div>
        )}
      </QueryPage>
    </>
  );
}
