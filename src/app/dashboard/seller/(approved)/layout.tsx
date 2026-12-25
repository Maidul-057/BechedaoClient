import type { ReactNode } from "react";
import { SellerApplication } from "@/components/seller/application-form";
import { PageHeader } from "@/components/ui/states";
import { requireRole } from "@/lib/session";

/** Selling pages need an approved account. Everyone else sees where their application stands. */
export default async function ApprovedLayout({ children }: { children: ReactNode }) {
  const user = await requireRole("seller");
  if (user.sellerStatus === "approved") return children;
  return (
    <div className="max-w-3xl">
      <PageHeader title={user.sellerStatus === "rejected" ? "Application not approved" : "Waiting for approval"}>
        Selling tools unlock once an admin approves your account. You can already buy, save and track items.
      </PageHeader>
      <SellerApplication />
    </div>
  );
}
