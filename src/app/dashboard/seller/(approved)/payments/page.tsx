import type { Metadata } from "next";
import { PaymentHistory } from "@/components/dashboard/payment-history";

export const metadata: Metadata = { title: "Payments" };

export default function Page() {
  return <PaymentHistory scope="sales" title="Payments" intro="Money received for your sales, including refunds." />;
}
