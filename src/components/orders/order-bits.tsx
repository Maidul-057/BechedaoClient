import Link from "next/link";
import { StatusBadge } from "@/components/ui/badges";
import { Photo } from "@/components/ui/photo";
import { formatDate, taka } from "@/lib/format";
import type { Order } from "@/lib/types";

export function ItemCell({ image, title, note }: { image: string; title: string; note?: string }) {
  return (
    <span className="flex items-center gap-3 text-left">
      <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-field bg-base-300">
        <Photo src={image} alt="" sizes="64px" />
      </span>
      <span className="min-w-0">
        <span className="line-clamp-2 font-semibold">{title}</span>
        {note && <span className="block text-sm text-muted">{note}</span>}
      </span>
    </span>
  );
}

export const OrderCell = ({ order }: { order: Order }) => (
  <ItemCell image={order.listingSnapshot.image} title={order.listingSnapshot.title} note={order.orderNumber} />
);

/** The five latest orders on an overview page. */
export function RecentOrders({ orders, hrefFor }: { orders: Order[]; hrefFor: (order: Order) => string }) {
  if (orders.length === 0) return <p className="text-muted">No orders yet.</p>;
  return (
    <ul className="divide-y divide-base-300">
      {orders.map((order) => (
        <li key={order._id}>
          <Link href={hrefFor(order)} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3 hover:bg-base-200/60">
            <OrderCell order={order} />
            <span className="flex items-center gap-3 text-sm">
              <span className="text-muted">{formatDate(order.createdAt)}</span>
              <StatusBadge status={order.status} />
              <span className="font-semibold tabular-nums">{taka(order.amount)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
