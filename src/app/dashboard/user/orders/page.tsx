import type { Metadata } from "next";
import { BuyerOrders } from "@/components/orders/buyer-orders";

export const metadata: Metadata = { title: "My Orders" };

export default function Page() {
  return <BuyerOrders title="My Orders" basePath="/dashboard/user/orders" />;
}
