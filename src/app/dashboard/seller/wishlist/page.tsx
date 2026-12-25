import type { Metadata } from "next";
import { Wishlist } from "@/components/dashboard/wishlist";

export const metadata: Metadata = { title: "Wishlist" };

export default function Page() {
  return <Wishlist />;
}
