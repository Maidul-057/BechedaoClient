import type { Metadata } from "next";
import { ListingForm } from "@/components/seller/listing-form";

export const metadata: Metadata = { title: "Create Listing" };

export default function Page() {
  return <ListingForm />;
}
