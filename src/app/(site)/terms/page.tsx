import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms" };

const SECTIONS = [
  ["Accounts", "Use your real name and keep your password private. One person may hold one account. We may ban accounts that mislead others."],
  ["Selling", "Sellers must be approved by an admin. Describe items honestly, show the real product in photos and list only what you own. Every listing is reviewed before it is published."],
  ["Buying", "The price on the listing is the price you pay. An order is confirmed once we verify your payment. Mark it as delivered when it arrives."],
  ["Payments and refunds", "Payments are handled by Stripe. We never see or store your card number. You can cancel an unpaid order yourself. For a paid order, send a refund request from the order page and an admin will review it."],
  ["Reviews", "You can write one review for each delivered order. We remove reviews that are abusive or false."],
  ["Prohibited items", "Weapons, drugs, stolen goods, counterfeit products, live animals and anything illegal in Bangladesh cannot be listed."],
];

export default function TermsPage() {
  return (
    <div className="shell max-w-3xl py-12">
      <h1 className="text-5xl">Terms of use</h1>
      <p className="mt-4 text-lg text-muted">The short, plain version of how we keep Bechedaw.com fair for everyone.</p>
      {SECTIONS.map(([title, text]) => (
        <section key={title} className="mt-8">
          <h2 className="text-2xl">{title}</h2>
          <p className="mt-2 leading-relaxed">{text}</p>
        </section>
      ))}
    </div>
  );
}
