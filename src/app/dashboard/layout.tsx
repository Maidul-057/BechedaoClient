import type { ReactNode } from "react";
import { requireRole } from "@/lib/session";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  await requireRole("user", "seller", "admin");
  return children;
}
