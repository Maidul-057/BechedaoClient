import type { Metadata } from "next";
import { ManageSellers } from "@/components/admin/people";

export const metadata: Metadata = { title: "Manage Sellers" };

export default function Page() {
  return <ManageSellers />;
}
