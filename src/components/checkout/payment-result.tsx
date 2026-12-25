"use client";

import { useQuery } from "@tanstack/react-query";
import { CircleCheck, CircleX, Undo2 } from "lucide-react";
import Link from "next/link";
import { Loading } from "@/components/ui/states";
import { api } from "@/lib/api";
import { taka } from "@/lib/format";
import type { Order } from "@/lib/types";

/** Reads the order's real status, because anyone can type /payment/success into the address bar. */
export function PaymentResult({ outcome, orderId }: { outcome: string; orderId: string | null }) {
  const { data: order, isLoading } = useQuery({
    queryKey: ["orders", "mine", orderId],
    queryFn: () => api<Order>(`/orders/mine/${orderId}`),
    enabled: Boolean(orderId),
    staleTime: 0,
  });
  if (isLoading) return <Loading label="Checking your payment" />;

  const status = order?.paymentStatus;
  const view =
    status === "paid"
      ? {
          icon: CircleCheck,
          tone: "text-success",
          title: "Payment successful",
          text: `We received ${taka(order!.amount)} for "${order!.listingSnapshot.title}". The seller has been told to ship it.`,
        }
      : status === "refunded"
        ? {
            icon: Undo2,
            tone: "text-info",
            title: "Your payment was refunded",
            text: "This item was no longer available when your payment arrived, so we sent the full amount back.",
          }
        : outcome === "cancelled"
          ? {
              icon: CircleX,
              tone: "text-warning",
              title: "Payment cancelled",
              text: "You have not been charged. Your order is saved, and you can pay for it later if the item is still available.",
            }
          : {
              icon: CircleX,
              tone: "text-error",
              title: "Payment not confirmed",
              text: "We could not confirm a payment for this order. If money left your account, contact us with your order number.",
            };
  const Icon = view.icon;

  return (
    <div className="shell flex justify-center py-16">
      <div className="panel w-full max-w-xl px-6 py-12 text-center">
        <Icon className={`mx-auto size-14 ${view.tone}`} strokeWidth={1.5} aria-hidden />
        <h1 className="mt-4 text-3xl">{view.title}</h1>
        <p className="mx-auto mt-3 max-w-md text-muted">{view.text}</p>
        {order && <p className="mt-3 font-semibold">Order {order.orderNumber}</p>}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {order && (
            <Link href={`/dashboard/orders/${order._id}`} className="btn btn-primary">
              View order
            </Link>
          )}
          <Link href="/listings" className="btn btn-outline btn-primary">
            Browse Listings
          </Link>
        </div>
      </div>
    </div>
  );
}
