import type { Metadata } from "next";
import { PaymentHistory } from "@/components/dashboard/payment-history";

export const metadata: Metadata = { title: "Payments" };

export default function Page() {
  return <PaymentHistory scope="mine" title="Payments" intro="Every payment you have started, and how it ended." />;
}
