import type { Metadata } from "next";
import { BuyerOrders } from "@/components/orders/buyer-orders";

export const metadata: Metadata = { title: "My Purchases" };

export default function Page() {
  return <BuyerOrders title="My Purchases" basePath="/dashboard/seller/purchases" />;
}
