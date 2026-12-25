import type { Metadata } from "next";
import { ManageReviews } from "@/components/admin/manage-reviews";

export const metadata: Metadata = { title: "Manage Reviews" };

export default function Page() {
  return <ManageReviews />;
}
