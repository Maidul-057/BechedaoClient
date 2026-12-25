"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { DataTable } from "@/components/dashboard/data-table";
import { QueryPage } from "@/components/dashboard/query-page";
import { FilterSelect, SearchField, Toolbar } from "@/components/dashboard/toolbar";
import { ItemCell } from "@/components/orders/order-bits";
import { StatusBadge } from "@/components/ui/badges";
import { ConfirmDialog } from "@/components/ui/dialog";
import { EmptyState, PageHeader } from "@/components/ui/states";
import { qs } from "@/lib/api";
import { formatDate, taka } from "@/lib/format";
import type { Listing } from "@/lib/types";
import { useAction } from "@/lib/use-action";
import { useFilters } from "@/lib/use-filters";

export function MyListings() {
  const { values, page, set, setPage } = useFilters("search", "status");
  const [toDelete, setToDelete] = useState<Listing | null>(null);
  const remove = useAction(() => setToDelete(null));
  const create = (
    <Link href="/dashboard/seller/listings/create" className="btn btn-primary">
      <Plus className="size-4" aria-hidden /> Create listing
    </Link>
  );
  return (
    <>
      <PageHeader title="My Listings" action={create}>
        Everything you have put up for sale.
      </PageHeader>
      <Toolbar>
        <SearchField value={values.search} placeholder="Search your listings" onSearch={(search) => set({ search })} />
        <FilterSelect
          label="Listing status"
          all="All statuses"
          value={values.status}
          options={["pending", ["approved", "Active"], "rejected", "sold"]}
          onChange={(status) => set({ status })}
        />
      </Toolbar>
      <QueryPage<Listing>
        path={`/listings/mine${qs({ ...values, page })}`}
        onPage={setPage}
        empty={
          <EmptyState title="No listings here" action={create}>
            Add a product with a few clear photos and a fair price.
          </EmptyState>
        }
      >
        {(listings) => (
          <DataTable
            label="My listings"
            rows={listings}
            columns={[
              {
                header: "Item",
                plain: true,
                cell: (row) => <ItemCell image={row.images[0]} title={row.title} note={row.rejectionReason ? `Rejected: ${row.rejectionReason}` : row.category?.name} />,
              },
              { header: "Price", align: "right", cell: (row) => <span className="font-semibold tabular-nums">{taka(row.price)}</span> },
              { header: "Status", cell: (row) => <StatusBadge status={row.status} label={row.status === "approved" ? "Active" : undefined} /> },
              { header: "Views", align: "right", cell: (row) => <span className="tabular-nums">{row.views}</span> },
              { header: "Created", cell: (row) => <span className="whitespace-nowrap">{formatDate(row.createdAt)}</span> },
              {
                header: "Actions",
                plain: true,
                align: "right",
                cell: (row) => (
                  <span className="flex gap-2 xl:justify-end">
                    {row.status !== "sold" && (
                      <Link href={`/dashboard/seller/listings/${row._id}/edit`} className="btn btn-sm btn-outline btn-primary">
                        <Pencil className="size-3.5" aria-hidden /> Edit
                      </Link>
                    )}
                    <button type="button" className="btn btn-sm btn-outline btn-error" onClick={() => setToDelete(row)}>
                      <Trash2 className="size-3.5" aria-hidden /> Delete
                    </button>
                  </span>
                ),
              },
            ]}
          />
        )}
      </QueryPage>
      {toDelete && (
        <ConfirmDialog
          title="Delete this listing?"
          confirmLabel="Delete listing"
          danger
          busy={remove.isPending}
          onClose={() => setToDelete(null)}
          onConfirm={() => remove.mutate({ path: `/listings/mine/${toDelete._id}`, method: "DELETE" })}
        >
          “{toDelete.title}” will leave your shop and the marketplace. Past orders and receipts are not affected.
        </ConfirmDialog>
      )}
    </>
  );
}
