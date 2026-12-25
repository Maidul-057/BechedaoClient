import type { Metadata } from "next";
import { EditListing } from "@/components/seller/listing-form";

export const metadata: Metadata = { title: "Edit Listing" };

export default async function Page({ params }: PageProps<"/dashboard/seller/listings/[id]/edit">) {
  return <EditListing id={(await params).id} />;
}
