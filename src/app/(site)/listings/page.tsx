import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingBrowser } from "@/components/listings/listing-browser";
import { Loading, PageHeader } from "@/components/ui/states";

export const metadata: Metadata = { title: "Browse Listings" };

export default function ListingsPage() {
  return (
    <div className="shell py-10">
      <PageHeader title="Browse listings">Pre-owned goods from verified sellers across Bangladesh.</PageHeader>
      <Suspense fallback={<Loading label="Loading listings" />}>
        <ListingBrowser />
      </Suspense>
    </div>
  );
}
