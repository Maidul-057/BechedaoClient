import { conditionLabel, formatDate, sellerName } from "@/lib/format";
import type { Order } from "@/lib/types";

/** jsPDF is loaded only when someone asks for a receipt. Its built-in fonts have no ৳, so it says BDT. */
export async function downloadReceipt(order: Order) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const left = 48;
  const right = doc.internal.pageSize.getWidth() - 48;
  const amount = `BDT ${order.amount.toLocaleString("en-US")}`;
  // Characters outside Latin-1, such as Bangla, would print as garbage.
  const latin = (text: string) => text.replace(/[^\x20-\xff]+/g, "?");

  doc.setFillColor("#0b6b4b").rect(0, 0, doc.internal.pageSize.getWidth(), 84, "F");
  doc.setTextColor("#ffffff").setFont("helvetica", "bold").setFontSize(22).text("Bechedaw.com", left, 50);
  doc.setFont("helvetica", "normal").setFontSize(12).text("Payment receipt", right, 50, { align: "right" });
  doc.setTextColor("#14231c");

  let y = 124;
  const row = (label: string, value: string) => {
    const lines = doc.splitTextToSize(latin(value), right - left - 150) as string[];
    doc.setFont("helvetica", "normal").setFontSize(11).setTextColor("#55665d").text(label, left, y);
    doc.setTextColor("#14231c").text(lines, left + 150, y);
    y += lines.length * 15 + 8;
  };
  const { shippingAddress: to } = order;
  row("Order number", order.orderNumber);
  row("Transaction ID", order.payment?.transactionId ?? "Not available");
  row("Payment date", formatDate(order.payment?.createdAt ?? order.createdAt));
  row("Payment status", order.paymentStatus === "refunded" ? "Refunded" : "Paid");
  row("Item", order.listingSnapshot.title);
  row("Condition", conditionLabel(order.listingSnapshot.condition));
  row("Seller", sellerName(order.seller));
  row("Buyer", order.buyer?.name ?? to.fullName);
  row("Ship to", `${to.fullName}, ${to.address}, ${to.city}. Phone ${to.phone}`);

  doc.setDrawColor("#dbe4de").line(left, y + 4, right, y + 4);
  doc.setFont("helvetica", "bold").setFontSize(15).text("Total", left, y + 32).text(amount, right, y + 32, { align: "right" });
  doc.save(`bechedaw-receipt-${order.orderNumber}.pdf`);
}
