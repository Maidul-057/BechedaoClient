import type { Metadata } from "next";
import { ReviewList } from "@/components/dashboard/review-list";

export const metadata: Metadata = { title: "Reviews" };

export default function Page() {
  return (
    <ReviewList
      scope="received"
      title="Reviews"
      intro="What buyers say about you. These make up your trust score."
      empty="Buyers can review you after their order is delivered."
    />
  );
}
