"use client";

import { useState } from "react";
import { DataTable } from "@/components/dashboard/data-table";
import { QueryPage } from "@/components/dashboard/query-page";
import { FilterSelect, SearchField, Toolbar } from "@/components/dashboard/toolbar";
import { OrderCell } from "@/components/orders/order-bits";
import { StatusBadge } from "@/components/ui/badges";
import { ConfirmDialog } from "@/components/ui/dialog";
import { EmptyState, PageHeader } from "@/components/ui/states";
import { qs } from "@/lib/api";
import { formatDate, taka } from "@/lib/format";
import type { Order } from "@/lib/types";
import { useAction } from "@/lib/use-action";
import { useFilters } from "@/lib/use-filters";

export function MySales() {
  const { values, page, set, setPage } = useFilters("search", "status");
  const [step, setStep] = useState<{ order: Order; status: "shipped" | "delivered" } | null>(null);
  const move = useAction(() => setStep(null));
  return (
    <>
      <PageHeader title="My Sales">Paid orders for your items. Ship them to the address shown.</PageHeader>
      <Toolbar>
        <SearchField value={values.search} placeholder="Search by order ID, item or buyer" onSearch={(search) => set({ search })} />
        <FilterSelect
          label="Order status"
          all="All statuses"
          value={values.status}
          options={[["confirmed", "To ship"], "shipped", "delivered", "refunded"]}
          onChange={(status) => set({ status })}
        />
      </Toolbar>
      <QueryPage<Order>
        path={`/orders/sales${qs({ ...values, page })}`}
        onPage={setPage}
        empty={<EmptyState title="No sales here">Orders appear as soon as a buyer has paid.</EmptyState>}
      >
        {(orders) => (
          <DataTable
            label="My sales"
            rows={orders}
            columns={[
              { header: "Order", plain: true, cell: (order) => <OrderCell order={order} /> },
              {
                header: "Buyer and address",
                plain: true,
                cell: (order) => (
                  <span className="block text-sm">
                    <span className="block font-semibold">{order.shippingAddress.fullName}</span>
                    <span className="block">{order.shippingAddress.phone}</span>
                    <span className="block text-muted">
                      {order.shippingAddress.address}, {order.shippingAddress.city}
                    </span>
                    {order.shippingAddress.note && <span className="block text-muted">Note: {order.shippingAddress.note}</span>}
                  </span>
                ),
              },
              { header: "Date", cell: (order) => <span className="whitespace-nowrap">{formatDate(order.createdAt)}</span> },
              { header: "Amount", align: "right", cell: (order) => <span className="font-semibold tabular-nums">{taka(order.amount)}</span> },
              { header: "Payment", cell: (order) => <StatusBadge status={order.paymentStatus} /> },
              { header: "Status", cell: (order) => <StatusBadge status={order.status} /> },
              {
                header: "Actions",
                plain: true,
                align: "right",
                cell: (order) =>
                  order.status === "confirmed" ? (
                    <button type="button" className="btn btn-sm btn-primary" onClick={() => setStep({ order, status: "shipped" })}>
                      Mark as Shipped
                    </button>
                  ) : order.status === "shipped" ? (
                    <button type="button" className="btn btn-sm btn-outline btn-primary" onClick={() => setStep({ order, status: "delivered" })}>
                      Mark as Delivered
                    </button>
                  ) : null,
              },
            ]}
          />
        )}
      </QueryPage>
      {step && (
        <ConfirmDialog
          title={step.status === "shipped" ? "Mark as shipped?" : "Mark as delivered?"}
          confirmLabel={step.status === "shipped" ? "Mark as Shipped" : "Mark as Delivered"}
          busy={move.isPending}
          onClose={() => setStep(null)}
          onConfirm={() => move.mutate({ path: `/orders/sales/${step.order._id}/status`, method: "PATCH", body: { status: step.status } })}
        >
          {step.status === "shipped"
            ? `We will tell ${step.order.shippingAddress.fullName} that "${step.order.listingSnapshot.title}" is on its way.`
            : "Only do this when the buyer has received the item. They will be asked for a review."}
        </ConfirmDialog>
      )}
    </>
  );
}
