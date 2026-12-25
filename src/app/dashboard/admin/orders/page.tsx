import type { Metadata } from "next";
import { ManageOrders } from "@/components/admin/manage-orders";

export const metadata: Metadata = { title: "Manage Orders" };

export default function Page() {
  return <ManageOrders />;
}
