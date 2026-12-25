import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout/checkout-view";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage({ params }: PageProps<"/checkout/[listingId]">) {
  await requireRole("user", "seller");
  const { listingId } = await params;
  return <CheckoutView listingId={listingId} />;
}
