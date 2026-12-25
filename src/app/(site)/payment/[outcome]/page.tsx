import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PaymentResult } from "@/components/checkout/payment-result";

export const metadata: Metadata = { title: "Payment" };

const OUTCOMES = ["success", "failed", "cancelled", "refunded"];

export default async function PaymentPage({ params, searchParams }: PageProps<"/payment/[outcome]">) {
  const { outcome } = await params;
  const { order } = await searchParams;
  if (!OUTCOMES.includes(outcome)) notFound();
  return <PaymentResult outcome={outcome} orderId={typeof order === "string" ? order : null} />;
}
