"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowLeft, Download } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { StatusBadge } from "@/components/ui/badges";
import { Photo } from "@/components/ui/photo";
import { Stars } from "@/components/ui/stars";
import { ErrorState, Loading } from "@/components/ui/states";
import { api } from "@/lib/api";
import { conditionLabel, formatDate, formatDateTime, sellerName, taka } from "@/lib/format";
import type { Order } from "@/lib/types";
import { BuyerOrderDialogs, type BuyerAction } from "./buyer-actions";
import { downloadReceipt } from "./receipt";

const STEP_LABELS = {
  pending: "Order placed",
  confirmed: "Payment confirmed",
  shipped: "Shipped by seller",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

export function OrderDetails({ id, basePath }: { id: string; basePath: string }) {
  const { data: order, error, refetch } = useQuery({ queryKey: ["orders", "mine", id], queryFn: () => api<Order>(`/orders/mine/${id}`) });
  const [action, setAction] = useState<BuyerAction | null>(null);
  const pay = useMutation({
    mutationFn: () => api<{ url: string }>("/payments/checkout", { method: "POST", body: { orderId: id } }),
    onSuccess: ({ url }) => window.location.assign(url),
  });
  const receipt = useMutation({ mutationFn: downloadReceipt });

  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!order) return <Loading label="Loading order" />;

  const wasPaid = order.paymentStatus === "paid" || order.paymentStatus === "refunded";
  const canRequestRefund = order.paymentStatus === "paid" && !order.refundRequest;
  return (
    <>
      <Link href={basePath} className="link-quiet mb-4 inline-flex items-center gap-1.5 text-sm">
        <ArrowLeft className="size-4" aria-hidden /> All orders
      </Link>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl">Order {order.orderNumber}</h1>
          <p className="mt-1 text-muted">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {order.status === "pending" && (
            <>
              <button type="button" className="btn btn-primary" disabled={pay.isPending || pay.isSuccess} onClick={() => pay.mutate()}>
                {(pay.isPending || pay.isSuccess) && <span className="loading loading-spinner loading-sm" />} Pay now
              </button>
              <button type="button" className="btn btn-outline btn-error" onClick={() => setAction("cancel")}>
                Cancel order
              </button>
            </>
          )}
          {order.status === "shipped" && (
            <button type="button" className="btn btn-primary" onClick={() => setAction("deliver")}>
              Mark as Delivered
            </button>
          )}
          {order.status === "delivered" && !order.review && (
            <button type="button" className="btn btn-primary" onClick={() => setAction("review")}>
              Leave a Review
            </button>
          )}
          {wasPaid && (
            <button type="button" className="btn btn-outline btn-primary" disabled={receipt.isPending} onClick={() => receipt.mutate(order)}>
              <Download className="size-4" aria-hidden /> Receipt
            </button>
          )}
          {canRequestRefund && (
            <button type="button" className="btn btn-ghost" onClick={() => setAction("refund")}>
              Request refund
            </button>
          )}
        </div>
      </div>

      {order.refundRequest && (
        <p className="panel mb-6 flex flex-wrap items-center gap-3 p-4">
          <StatusBadge status={order.refundRequest.status} label={`Refund ${order.refundRequest.status}`} />
          <span className="text-muted">{order.refundRequest.reason}</span>
        </p>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="panel flex flex-wrap gap-5 p-5">
            <span className="relative aspect-4/3 w-full overflow-hidden rounded-field bg-base-300 sm:w-52">
              <Photo src={order.listingSnapshot.image} alt={order.listingSnapshot.title} sizes="(min-width: 640px) 208px, 100vw" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-2xl">{order.listingSnapshot.title}</h2>
              <p className="mt-1 text-muted">
                {conditionLabel(order.listingSnapshot.condition)}, {order.listingSnapshot.location}
              </p>
              <p className="price-tag mt-4">{taka(order.amount)}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <StatusBadge status={order.status} />
                <StatusBadge status={order.paymentStatus} label={`Payment ${order.paymentStatus}`} />
              </div>
            </div>
          </section>
          {order.review && (
            <section className="panel p-5">
              <h2 className="mb-2 text-xl">Your review</h2>
              <Stars rating={order.review.rating} />
              <p className="mt-2">{order.review.comment}</p>
            </section>
          )}
          <section className="panel grid gap-6 p-5 sm:grid-cols-2">
            <div>
              <h2 className="mb-2 text-xl">Seller</h2>
              <p className="font-semibold">{sellerName(order.seller)}</p>
              {/* Contact details are shown once there is a paid order between the two. */}
              {wasPaid && order.seller?.phone && <p>{order.seller.phone}</p>}
              {wasPaid && order.seller?.email && <p className="break-all text-muted">{order.seller.email}</p>}
            </div>
            <div>
              <h2 className="mb-2 text-xl">Ship to</h2>
              <p className="font-semibold">{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.phone}</p>
              <p className="text-muted">
                {order.shippingAddress.address}, {order.shippingAddress.city}
              </p>
            </div>
            {order.payment && (
              <div className="sm:col-span-2">
                <h2 className="mb-2 text-xl">Payment</h2>
                <p className="text-muted">
                  Transaction <span className="font-mono text-sm break-all text-base-content">{order.payment.transactionId}</span> on{" "}
                  {formatDate(order.payment.createdAt)}
                </p>
              </div>
            )}
          </section>
        </div>
        <section className="panel p-5">
          <h2 className="mb-4 text-xl">Timeline</h2>
          <ol className="space-y-5 border-l-2 border-base-300 pl-5">
            {order.timeline.map((step, i) => (
              <li key={i} className="relative">
                <span
                  className={`absolute top-1 -left-[1.72rem] size-3.5 rounded-full border-2 border-base-100 ${i === order.timeline.length - 1 ? "bg-primary" : "bg-muted"}`}
                  aria-hidden
                />
                <p className="font-semibold">{STEP_LABELS[step.status]}</p>
                <p className="text-sm text-muted">{formatDateTime(step.at)}</p>
                {step.note && <p className="text-sm text-muted">{step.note}</p>}
              </li>
            ))}
          </ol>
        </section>
      </div>
      {action && <BuyerOrderDialogs order={order} action={action} onClose={() => setAction(null)} />}
    </>
  );
}
