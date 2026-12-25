import type { Metadata } from "next";
import { Transactions } from "@/components/admin/transactions";

export const metadata: Metadata = { title: "Transactions" };

export default function Page() {
  return <Transactions />;
}
