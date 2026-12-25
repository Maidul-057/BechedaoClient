import type { Metadata } from "next";
import { MyListings } from "@/components/seller/my-listings";

export const metadata: Metadata = { title: "My Listings" };

export default function Page() {
  return <MyListings />;
}
