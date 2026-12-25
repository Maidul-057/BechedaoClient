import type { Metadata } from "next";
import { SellerOverview } from "@/components/seller/seller-overview";

export const metadata: Metadata = { title: "Seller Dashboard" };

export default function Page() {
  return <SellerOverview />;
}
