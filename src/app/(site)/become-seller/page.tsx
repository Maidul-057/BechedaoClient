import { BadgeCheck, Camera, Wallet } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SellerApplication } from "@/components/seller/application-form";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Become a Seller" };

const POINTS = [
  { icon: BadgeCheck, title: "Get verified once", text: "Tell us what you sell and upload your NID or business document." },
  { icon: Camera, title: "List in minutes", text: "Add up to five photos, a fair description and your price." },
  { icon: Wallet, title: "Ship after payment", text: "You only send an item once the buyer has paid for it." },
];

export default async function BecomeSellerPage() {
  const session = await getSession();
  const role = session?.user.role;
  if (role === "seller") redirect("/dashboard/seller");

  return (
    <div className="shell grid items-start gap-10 py-12 lg:grid-cols-2">
      <div>
        <h1 className="text-5xl">Sell to people who will use it</h1>
        <p className="mt-4 max-w-lg text-lg text-muted">
          Listing is free. We verify every seller, so buyers trust you from your very first item.
        </p>
        <ul className="mt-8 space-y-6">
          {POINTS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-box bg-primary text-primary-content">
                <Icon className="size-6" aria-hidden />
              </span>
              <div>
                <h2 className="text-xl">{title}</h2>
                <p className="text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      {role === "user" ? (
        <SellerApplication />
      ) : role === "admin" ? (
        <p className="panel p-8">Admin accounts cannot sell. Use a separate account to list items.</p>
      ) : (
        <div className="panel p-8">
          <h2 className="text-2xl">Start with an account</h2>
          <p className="mt-2 text-muted">Register as a seller, or log in if you already buy on Bechedaw.com and want to sell too.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/register?role=sell" className="btn btn-primary">
              Register as a seller
            </Link>
            <Link href="/login?next=/become-seller" className="btn btn-outline btn-primary">
              Login
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
