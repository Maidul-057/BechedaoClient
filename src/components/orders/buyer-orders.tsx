"use client";

import Link from "next/link";
import { useState } from "react";
import { DataTable } from "@/components/dashboard/data-table";
import { QueryPage } from "@/components/dashboard/query-page";
import { FilterSelect, SearchField, Toolbar } from "@/components/dashboard/toolbar";
import { StatusBadge } from "@/components/ui/badges";
import { EmptyState, PageHeader } from "@/components/ui/states";
import { qs } from "@/lib/api";
import { formatDate, taka } from "@/lib/format";
import type { Order } from "@/lib/types";
import { useFilters } from "@/lib/use-filters";
import { BuyerOrderDialogs } from "./buyer-actions";
import { OrderCell } from "./order-bits";

/** Orders placed by the current account. Buyers see it as My Orders, sellers as My Purchases. */
export function BuyerOrders({ title, basePath }: { title: string; basePath: string }) {
  const { values, page, set, setPage } = useFilters("search", "status");
  const [selected, setSelected] = useState<{ order: Order; action: "deliver" | "review" } | null>(null);

  return (
    <>
      <PageHeader title={title}>Track deliveries, pay for saved orders and leave reviews.</PageHeader>
      <Toolbar>
        <SearchField value={values.search} placeholder="Search by order ID or item" onSearch={(search) => set({ search })} />
        <FilterSelect
          label="Order status"
          all="All statuses"
          value={values.status}
          options={["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"]}
          onChange={(status) => set({ status })}
        />
      </Toolbar>
      <QueryPage<Order>
        path={`/orders/mine${qs({ ...values, page })}`}
        onPage={setPage}
        empty={
          <EmptyState
            title="No orders here"
            action={
              <Link href="/listings" className="btn btn-primary">
                Explore Listings
              </Link>
            }
          >
            When you buy something, you can follow it from this page.
          </EmptyState>
        }
      >
        {(orders) => (
          <DataTable
            label={title}
            rows={orders}
            columns={[
              { header: "Order", plain: true, cell: (order) => <OrderCell order={order} /> },
              { header: "Date", cell: (order) => <span className="whitespace-nowrap">{formatDate(order.createdAt)}</span> },
              { header: "Amount", align: "right", cell: (order) => <span className="font-semibold tabular-nums">{taka(order.amount)}</span> },
              { header: "Payment", cell: (order) => <StatusBadge status={order.paymentStatus} /> },
              { header: "Status", cell: (order) => <StatusBadge status={order.status} /> },
              {
                header: "Actions",
                plain: true,
                align: "right",
                cell: (order) => (
                  <span className="flex flex-wrap gap-2 xl:justify-end">
                    {order.status === "shipped" && (
                      <button type="button" className="btn btn-sm btn-primary" onClick={() => setSelected({ order, action: "deliver" })}>
                        Mark as Delivered
                      </button>
                    )}
                    {order.status === "delivered" && !order.review && (
                      <button type="button" className="btn btn-sm btn-primary" onClick={() => setSelected({ order, action: "review" })}>
                        Leave a Review
                      </button>
                    )}
                    <Link href={`${basePath}/${order._id}`} className="btn btn-sm btn-outline btn-primary">
                      Details
                    </Link>
                  </span>
                ),
              },
            ]}
          />
        )}
      </QueryPage>
      {selected && <BuyerOrderDialogs {...selected} onClose={() => setSelected(null)} />}
    </>
  );
}

