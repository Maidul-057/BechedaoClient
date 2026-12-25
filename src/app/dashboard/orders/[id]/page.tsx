import { redirect } from "next/navigation";
import { ordersPath } from "@/lib/format";
import { requireRole } from "@/lib/session";

/** One address for "your order" that works for every shopper, used in notifications and receipts. */
export default async function OrderRedirect({ params }: PageProps<"/dashboard/orders/[id]">) {
  const user = await requireRole("user", "seller");
  redirect(`${ordersPath(user.role)}/${encodeURIComponent((await params).id)}`);
}
