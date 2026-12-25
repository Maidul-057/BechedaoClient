import type { Metadata } from "next";
import { UserOverview } from "@/components/dashboard/user-overview";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Dashboard" };

export default async function Page() {
  const user = await requireRole("user");
  return <UserOverview name={user.name} />;
}
