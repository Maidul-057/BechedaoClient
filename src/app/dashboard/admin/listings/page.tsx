import type { Metadata } from "next";
import { ManageListings } from "@/components/admin/manage-listings";

export const metadata: Metadata = { title: "Manage Listings" };

export default function Page() {
  return <ManageListings />;
}
