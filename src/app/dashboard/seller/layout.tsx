import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/shell";
import { requireRole } from "@/lib/session";

export default async function SellerLayout({ children }: { children: ReactNode }) {
  const user = await requireRole("seller");
  return (
    <DashboardShell kind={user.sellerStatus === "approved" ? "seller" : "pending-seller"} user={{ name: user.name, image: user.image }}>
      {children}
    </DashboardShell>
  );
}
