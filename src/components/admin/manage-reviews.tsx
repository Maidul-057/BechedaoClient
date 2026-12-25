"use client";

import { useState } from "react";
import { DataTable } from "@/components/dashboard/data-table";
import { QueryPage } from "@/components/dashboard/query-page";
import { FilterSelect, Toolbar } from "@/components/dashboard/toolbar";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Stars } from "@/components/ui/stars";
import { EmptyState, PageHeader } from "@/components/ui/states";
import { qs } from "@/lib/api";
import { formatDate, sellerName } from "@/lib/format";
import type { Review } from "@/lib/types";
import { useAction } from "@/lib/use-action";
import { useFilters } from "@/lib/use-filters";

export function ManageReviews() {
  const { values, page, set, setPage } = useFilters("rating");
  const [removing, setRemoving] = useState<Review | null>(null);
  const remove = useAction(() => setRemoving(null));
  return (
    <>
      <PageHeader title="Manage Reviews">Remove reviews that are abusive or false.</PageHeader>
      <Toolbar>
        <FilterSelect
          label="Rating"
          all="All ratings"
          value={values.rating}
          options={["5", "4", "3", "2", "1"].map((value): [string, string] => [value, `${value} ${value === "1" ? "star" : "stars"}`])}
          onChange={(rating) => set({ rating })}
        />
      </Toolbar>
      <QueryPage<Review>
        path={`/reviews/manage${qs({ ...values, page })}`}
        onPage={setPage}
        empty={<EmptyState title="No reviews found">Reviews appear after buyers receive their orders.</EmptyState>}
      >
        {(reviews) => (
          <DataTable
            label="Reviews"
            rows={reviews}
            columns={[
              {
                header: "Review",
                plain: true,
                cell: (row) => (
                  <span className="block max-w-xl">
                    <Stars rating={row.rating} size={14} />
                    <span className="block">{row.comment}</span>
                    <span className="block text-sm text-muted">{row.order?.title}</span>
                  </span>
                ),
              },
              { header: "Buyer", cell: (row) => row.reviewer?.name ?? "Former member" },
              { header: "Seller", cell: (row) => sellerName(row.seller) },
              { header: "Date", cell: (row) => <span className="whitespace-nowrap">{formatDate(row.createdAt)}</span> },
              {
                header: "Actions",
                plain: true,
                align: "right",
                cell: (row) => (
                  <button type="button" className="btn btn-sm btn-outline btn-error" onClick={() => setRemoving(row)}>
                    Remove
                  </button>
                ),
              },
            ]}
          />
        )}
      </QueryPage>
      {removing && (
        <ConfirmDialog
          title="Remove this review?"
          confirmLabel="Remove review"
          danger
          busy={remove.isPending}
          onClose={() => setRemoving(null)}
          onConfirm={() => remove.mutate({ path: `/reviews/manage/${removing._id}`, method: "DELETE" })}
        >
          The seller&apos;s trust score will be worked out again without it.
        </ConfirmDialog>
      )}
    </>
  );
}
