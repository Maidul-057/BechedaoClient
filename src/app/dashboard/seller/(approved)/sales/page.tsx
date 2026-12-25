import type { Metadata } from "next";
import { MySales } from "@/components/seller/my-sales";

export const metadata: Metadata = { title: "My Sales" };

export default function Page() {
  return <MySales />;
}
