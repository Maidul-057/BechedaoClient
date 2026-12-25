import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/shell";
import { requireRole } from "@/lib/session";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireRole("admin");
  return (
    <DashboardShell kind="admin" user={{ name: user.name, image: user.image }}>
      {children}
    </DashboardShell>
  );
}
