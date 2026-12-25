import type { Metadata } from "next";
import { OrderDetails } from "@/components/orders/order-details";

export const metadata: Metadata = { title: "Order details" };

export default async function Page({ params }: PageProps<"/dashboard/seller/purchases/[id]">) {
  return <OrderDetails id={(await params).id} basePath="/dashboard/seller/purchases" />;
}
