import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/ui/photo";

export const metadata: Metadata = { title: "About Us" };

const PROBLEMS = [
  ["No way to check a seller", "Sellers apply with an identity document and are approved before they can list."],
  ["Endless scrolling to find one item", "Search by product, price, condition, category and city in one place."],
  ["Risky cash and transfers", "Pay by card through Stripe. The order starts only after we confirm the payment."],
  ["Nobody to turn to", "Admins review listings, handle refund requests and remove bad actors."],
];

export default function AboutPage() {
  return (
    <div className="shell py-12">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <h1 className="text-5xl">A fair place for things with life left in them</h1>
          <p className="mt-5 text-lg text-muted">
            “Beche daw” means “sell it off”. It is what you hear when a drawer is full or a flat is too small. We started Bechedaw.com to
            make that easy, and to make buying second-hand feel as safe as buying new.
          </p>
          <p className="mt-4 text-lg text-muted">
            Every item that finds a second owner saves someone money and keeps one more thing out of the bin.
          </p>
        </div>
        <div className="panel relative aspect-4/3 overflow-hidden">
          <Photo
            src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=75"
            alt="A shopkeeper handing an order to a customer"
            sizes="(min-width: 1024px) 50vw, 100vw"
            priority
          />
        </div>
      </div>
      <section className="mt-16">
        <h2 className="text-3xl">What we set out to fix</h2>
        <dl className="mt-6 divide-y divide-base-300 border-y border-base-300">
          {PROBLEMS.map(([problem, answer]) => (
            <div key={problem} className="grid gap-1 py-5 md:grid-cols-[1fr_1.6fr] md:gap-8">
              <dt className="font-display text-xl font-bold">{problem}</dt>
              <dd className="text-muted">{answer}</dd>
            </div>
          ))}
        </dl>
      </section>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/listings" className="btn btn-primary">
          Explore Listings
        </Link>
        <Link href="/contact" className="btn btn-outline btn-primary">
          Contact us
        </Link>
      </div>
    </div>
  );
}
