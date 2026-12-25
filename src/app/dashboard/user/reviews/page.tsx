import type { Metadata } from "next";
import { ReviewList } from "@/components/dashboard/review-list";

export const metadata: Metadata = { title: "My Reviews" };

export default function Page() {
  return (
    <ReviewList
      scope="mine"
      title="My Reviews"
      intro="What you told other buyers."
      empty="Once an order is delivered, you can review it from My Orders."
    />
  );
}
