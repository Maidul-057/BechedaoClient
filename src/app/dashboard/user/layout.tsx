import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/shell";
import { requireRole } from "@/lib/session";

export default async function UserLayout({ children }: { children: ReactNode }) {
  const user = await requireRole("user", "seller");
  // A buyer whose seller application was just approved lands here with an old link.
  if (user.role === "seller") redirect("/dashboard/seller");
  return (
    <DashboardShell kind="user" user={{ name: user.name, image: user.image }}>
      {children}
    </DashboardShell>
  );
}
