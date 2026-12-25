import { redirect } from "next/navigation";
import { dashboardHome } from "@/lib/format";
import { requireRole } from "@/lib/session";

export default async function DashboardIndex() {
  const user = await requireRole("user", "seller", "admin");
  redirect(dashboardHome(user.role));
}
