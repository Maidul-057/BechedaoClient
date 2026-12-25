"use client";

import Link from "next/link";
import { useState } from "react";
import { DataTable } from "@/components/dashboard/data-table";
import { QueryPage } from "@/components/dashboard/query-page";
import { FilterSelect, SearchField, Toolbar } from "@/components/dashboard/toolbar";
import { useCategories } from "@/components/listings/listing-browser";
import { ItemCell } from "@/components/orders/order-bits";
import { ConditionBadge, StatusBadge } from "@/components/ui/badges";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { Photo } from "@/components/ui/photo";
import { EmptyState, PageHeader } from "@/components/ui/states";
import { qs } from "@/lib/api";
import { formatDate, sellerName, taka } from "@/lib/format";
import type { Listing } from "@/lib/types";
import { useAction } from "@/lib/use-action";
import { useFilters } from "@/lib/use-filters";

export function ManageListings() {
  const { values, page, set, setPage } = useFilters("search", "status", "category", "sort");
  const { data: categories } = useCategories();
  const [reviewing, setReviewing] = useState<Listing | null>(null);
  const [removing, setRemoving] = useState<Listing | null>(null);
  const remove = useAction(() => setRemoving(null));
  const feature = useAction();

  return (
    <>
      <PageHeader title="Manage Listings">Review new items, choose featured ones and remove what does not belong.</PageHeader>
      <Toolbar>
        <SearchField value={values.search} placeholder="Search title or description" onSearch={(search) => set({ search })} />
        <FilterSelect
          label="Listing status"
          all="All statuses"
          value={values.status}
          options={["pending", ["approved", "Active"], "rejected", "sold"]}
          onChange={(status) => set({ status })}
        />
        <FilterSelect
          label="Category"
          all="All categories"
          value={values.category}
          options={(categories ?? []).map((category) => [category._id, category.name])}
          onChange={(category) => set({ category })}
        />
        <FilterSelect
          label="Sort by"
          value={values.sort || "newest"}
          options={[
            ["newest", "Newest"],
            ["popular", "Most viewed"],
            ["price-asc", "Price: low to high"],
            ["price-desc", "Price: high to low"],
          ]}
          onChange={(sort) => set({ sort })}
        />
      </Toolbar>
      <QueryPage<Listing>
        path={`/listings/manage${qs({ ...values, page })}`}
        onPage={setPage}
        empty={<EmptyState title="No listings found">Try a different search or filter.</EmptyState>}
      >
        {(listings) => (
          <DataTable
            label="Listings"
            rows={listings}
            columns={[
              { header: "Item", plain: true, cell: (row) => <ItemCell image={row.images[0]} title={row.title} note={row.category?.name} /> },
              { header: "Seller", cell: (row) => sellerName(row.seller) },
              { header: "Price", align: "right", cell: (row) => <span className="font-semibold tabular-nums">{taka(row.price)}</span> },
              { header: "Views", align: "right", cell: (row) => row.views },
              { header: "Created", cell: (row) => <span className="whitespace-nowrap">{formatDate(row.createdAt)}</span> },
              { header: "Status", cell: (row) => <StatusBadge status={row.status} label={row.status === "approved" ? "Active" : undefined} /> },
              {
                header: "Actions",
                plain: true,
                align: "right",
                cell: (row) => (
                  <span className="flex flex-wrap gap-2 xl:justify-end">
                    {row.status === "pending" ? (
                      <button type="button" className="btn btn-sm btn-primary" onClick={() => setReviewing(row)}>
                        Review
                      </button>
                    ) : (
                      row.status !== "rejected" && (
                        <Link href={`/listings/${row._id}`} className="btn btn-sm btn-ghost">
                          View
                        </Link>
                      )
                    )}
                    {(row.status === "approved" || row.status === "active") && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline btn-primary"
                        disabled={feature.isPending}
                        onClick={() =>
                          feature.mutate({ path: `/listings/manage/${row._id}/feature`, method: "PATCH", body: { isFeatured: !row.isFeatured } })
                        }
                      >
                        {row.isFeatured ? "Unfeature" : "Feature"}
                      </button>
                    )}
                    <button type="button" className="btn btn-sm btn-outline btn-error" onClick={() => setRemoving(row)}>
                      Remove
                    </button>
                  </span>
                ),
              },
            ]}
          />
        )}
      </QueryPage>
      {reviewing && <ReviewListing listing={reviewing} onClose={() => setReviewing(null)} />}
      {removing && (
        <ConfirmDialog
          title="Remove this listing?"
          confirmLabel="Remove listing"
          danger
          busy={remove.isPending}
          onClose={() => setRemoving(null)}
          onConfirm={() => remove.mutate({ path: `/listings/manage/${removing._id}`, method: "DELETE" })}
        >
          “{removing.title}” will leave the marketplace and the seller will be told. Past orders are not affected.
        </ConfirmDialog>
      )}
    </>
  );
}

function ReviewListing({ listing, onClose }: { listing: Listing; onClose: () => void }) {
  const [reason, setReason] = useState("");
  const run = useAction(onClose);
  const decide = (decision: "approved" | "rejected") =>
    run.mutate({ path: `/listings/manage/${listing._id}/review`, method: "PATCH", body: { decision, reason: reason || undefined } });
  return (
    <Dialog title={listing.title} onClose={onClose} wide>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {listing.images.map((image) => (
          <span key={image} className="relative aspect-4/3 overflow-hidden rounded-field bg-base-300">
            <Photo src={image} alt="" sizes="240px" />
          </span>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className="price-tag">{taka(listing.price)}</span>
        <ConditionBadge condition={listing.condition} />
        <span className="text-muted">
          {listing.category?.name}, {listing.location}
        </span>
      </div>
      <p className="mt-4 whitespace-pre-line">{listing.description}</p>
      <p className="mt-3 text-sm text-muted">Sold by {sellerName(listing.seller)}</p>
      <label className="mt-5 block">
        <span className="mb-1.5 block text-sm font-semibold">Reason if you reject it (optional)</span>
        <input className="input w-full" maxLength={300} value={reason} onChange={(event) => setReason(event.target.value)} />
      </label>
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" className="btn btn-outline btn-error" disabled={run.isPending} onClick={() => decide("rejected")}>
          Reject
        </button>
        <button type="button" className="btn btn-primary" disabled={run.isPending} onClick={() => decide("approved")}>
          Approve
        </button>
      </div>
    </Dialog>
  );
}
