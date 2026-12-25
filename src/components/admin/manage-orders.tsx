"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { DataTable } from "@/components/dashboard/data-table";
import { QueryPage } from "@/components/dashboard/query-page";
import { FilterSelect, SearchField, Toolbar } from "@/components/dashboard/toolbar";
import { ItemCell, OrderCell } from "@/components/orders/order-bits";
import { StatusBadge } from "@/components/ui/badges";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { EmptyState, ErrorState, Loading, PageHeader } from "@/components/ui/states";
import { api, qs } from "@/lib/api";
import { formatDate, formatDateTime, sellerName, taka } from "@/lib/format";
import type { Order, PersonRef } from "@/lib/types";
import { useAction } from "@/lib/use-action";
import { useFilters } from "@/lib/use-filters";

export function ManageOrders() {
  const { values, page, set, setPage, clear } = useFilters("search", "status", "paymentStatus", "refund", "from", "to");
  const [viewing, setViewing] = useState<string | null>(null);
  const isFiltered = Object.values(values).some(Boolean);
  return (
    <>
      <PageHeader title="Manage Orders">Every order on the platform, with refund requests.</PageHeader>
      <Toolbar>
        <SearchField value={values.search} placeholder="Search by order ID or user" onSearch={(search) => set({ search })} />
        <FilterSelect
          label="Order status"
          all="All statuses"
          value={values.status}
          options={["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"]}
          onChange={(status) => set({ status })}
        />
        <FilterSelect
          label="Payment status"
          all="All payments"
          value={values.paymentStatus}
          options={["unpaid", "paid", "failed", "refunded"]}
          onChange={(paymentStatus) => set({ paymentStatus })}
        />
        <label className="flex items-center gap-2 text-sm text-muted">
          From
          <input type="date" className="input w-auto" value={values.from} max={values.to || undefined} onChange={(event) => set({ from: event.target.value })} />
        </label>
        <label className="flex items-center gap-2 text-sm text-muted">
          To
          <input type="date" className="input w-auto" value={values.to} min={values.from || undefined} onChange={(event) => set({ to: event.target.value })} />
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            className="checkbox checkbox-primary checkbox-sm"
            checked={values.refund === "requested"}
            onChange={(event) => set({ refund: event.target.checked ? "requested" : "" })}
          />
          Refund requests only
        </label>
        {isFiltered && (
          <button type="button" className="btn btn-ghost" onClick={clear}>
            Clear
          </button>
        )}
      </Toolbar>
      <QueryPage<Order>
        path={`/orders/manage${qs({ ...values, page })}`}
        onPage={setPage}
        empty={<EmptyState title="No orders found">Try a different search or filter.</EmptyState>}
      >
        {(orders) => (
          <DataTable
            label="Orders"
            rows={orders}
            columns={[
              { header: "Order", plain: true, cell: (order) => <OrderCell order={order} /> },
              { header: "Buyer", cell: (order) => order.buyer?.name ?? "Unknown" },
              { header: "Seller", cell: (order) => sellerName(order.seller) },
              { header: "Date", cell: (order) => <span className="whitespace-nowrap">{formatDate(order.createdAt)}</span> },
              { header: "Amount", align: "right", cell: (order) => <span className="font-semibold tabular-nums">{taka(order.amount)}</span> },
              { header: "Payment", cell: (order) => <StatusBadge status={order.paymentStatus} /> },
              { header: "Status", cell: (order) => <StatusBadge status={order.status} /> },
              {
                header: "Actions",
                plain: true,
                align: "right",
                cell: (order) => (
                  <button
                    type="button"
                    className={`btn btn-sm ${order.refundRequest?.status === "requested" ? "btn-primary" : "btn-outline btn-primary"}`}
                    onClick={() => setViewing(order._id)}
                  >
                    {order.refundRequest?.status === "requested" ? "Review refund" : "Details"}
                  </button>
                ),
              },
            ]}
          />
        )}
      </QueryPage>
      {viewing && <AdminOrderDialog id={viewing} onClose={() => setViewing(null)} />}
    </>
  );
}

function AdminOrderDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const { data: order, error, refetch } = useQuery({ queryKey: ["orders", "manage", id], queryFn: () => api<Order>(`/orders/manage/${id}`) });
  const [decision, setDecision] = useState<boolean | null>(null);
  const resolve = useAction(onClose);

  if (order && decision !== null) {
    return (
      <ConfirmDialog
        title={decision ? "Refund this order?" : "Decline this request?"}
        confirmLabel={decision ? `Refund ${taka(order.amount)}` : "Decline request"}
        danger={decision}
        busy={resolve.isPending}
        onClose={() => setDecision(null)}
        onConfirm={() => resolve.mutate({ path: `/orders/manage/${id}/refund`, method: "POST", body: { approve: decision } })}
      >
        {decision
          ? "The full amount goes back to the buyer through the payment gateway. This cannot be undone."
          : "The buyer will be told, and the order stays as it is."}
      </ConfirmDialog>
    );
  }

  return (
    <Dialog title={order ? `Order ${order.orderNumber}` : "Order"} onClose={onClose} wide>
      {error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !order ? (
        <Loading />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <ItemCell image={order.listingSnapshot.image} title={order.listingSnapshot.title} note={order.listingSnapshot.location} />
            <span className="price-tag">{taka(order.amount)}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusBadge status={order.status} />
            <StatusBadge status={order.paymentStatus} label={`Payment ${order.paymentStatus}`} />
          </div>
          {order.refundRequest && (
            <div className="rounded-box border border-warning/30 bg-warning/8 p-4">
              <p className="font-semibold">Refund {order.refundRequest.status}</p>
              <p className="mt-1">{order.refundRequest.reason}</p>
              <p className="mt-1 text-sm text-muted">{formatDateTime(order.refundRequest.requestedAt)}</p>
            </div>
          )}
          <div className="grid gap-5 sm:grid-cols-3">
            <Person title="Buyer" person={order.buyer} />
            <Person title="Seller" person={order.seller} />
            <div>
              <h3 className="text-lg">Ship to</h3>
              <p className="text-sm">
                {order.shippingAddress.fullName}, {order.shippingAddress.phone}
              </p>
              <p className="text-sm text-muted">
                {order.shippingAddress.address}, {order.shippingAddress.city}
              </p>
            </div>
          </div>
          {order.payment && (
            <p className="text-sm text-muted">
              Transaction <span className="font-mono break-all text-base-content">{order.payment.transactionId}</span>
            </p>
          )}
          <div>
            <h3 className="text-lg">Timeline</h3>
            <ul className="mt-1 space-y-1 text-sm">
              {order.timeline.map((step, i) => (
                <li key={i} className="flex justify-between gap-4">
                  <span className="capitalize">{step.status}</span>
                  <span className="text-muted">{formatDateTime(step.at)}</span>
                </li>
              ))}
            </ul>
          </div>
          {order.paymentStatus === "paid" && (
            <div className="flex justify-end gap-2 border-t border-base-300 pt-4">
              {order.refundRequest?.status === "requested" && (
                <button type="button" className="btn btn-ghost" onClick={() => setDecision(false)}>
                  Decline request
                </button>
              )}
              <button type="button" className="btn btn-error" onClick={() => setDecision(true)}>
                Refund order
              </button>
            </div>
          )}
        </div>
      )}
    </Dialog>
  );
}

function Person({ title, person }: { title: string; person?: PersonRef | null }) {
  return (
    <div>
      <h3 className="text-lg">{title}</h3>
      <p className="text-sm">{sellerName(person)}</p>
      <p className="text-sm break-all text-muted">{person?.email}</p>
      {person?.phone && <p className="text-sm text-muted">{person.phone}</p>}
    </div>
  );
}
