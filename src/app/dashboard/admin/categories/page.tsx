import type { Metadata } from "next";
import { ManageCategories } from "@/components/admin/manage-categories";

export const metadata: Metadata = { title: "Manage Categories" };

export default function Page() {
  return <ManageCategories />;
}
