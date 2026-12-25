import type { Metadata } from "next";
import { SellerApplication } from "@/components/seller/application-form";
import { PageHeader } from "@/components/ui/states";

export const metadata: Metadata = { title: "Become a Seller" };

export default function Page() {
  return (
    <div className="max-w-3xl">
      <PageHeader title="Become a Seller">Tell us about your shop. An admin reviews every application.</PageHeader>
      <SellerApplication />
    </div>
  );
}
