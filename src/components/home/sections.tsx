"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BadgeCheck, CreditCard, MessageCircle, MessagesSquare, PackageCheck, ScanSearch, Tag, UserPlus } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { CategoryCard, CategoryGridSkeleton, CATEGORY_GRID } from "@/components/listings/category-card";
import { useCategories } from "@/components/listings/listing-browser";
import { GRID, ListingCard, ListingGridSkeleton } from "@/components/listings/listing-card";
import { Avatar } from "@/components/ui/avatar";
import { Reveal } from "@/components/ui/reveal";
import { Stars } from "@/components/ui/stars";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { publicApi } from "@/lib/api";
import type { Listing, Review } from "@/lib/types";

function SectionHeading({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="text-3xl sm:text-4xl">{title}</h2>
        {children && <p className="mt-2 max-w-xl text-muted">{children}</p>}
      </div>
      {action}
    </div>
  );
}

const SeeAll = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} className="link-quiet inline-flex items-center gap-1.5">
    {children} <ArrowRight className="size-4" aria-hidden />
  </Link>
);

export function FeaturedListings() {
  const { data, error, refetch } = useQuery({
    queryKey: ["listings", "featured"],
    queryFn: () => publicApi<Listing[]>("/listings/featured"),
  });
  return (
    <section className="shell py-16">
      <SectionHeading title="Featured this week" action={<SeeAll href="/listings">See all listings</SeeAll>}>
        Hand-picked by our team from recently approved listings.
      </SectionHeading>
      {error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !data ? (
        <ListingGridSkeleton />
      ) : data.length === 0 ? (
        <EmptyState
          title="No featured listings yet"
          action={
            <Link href="/listings" className="btn btn-primary">
              Explore Listings
            </Link>
          }
        >
          New picks appear here as soon as they are approved.
        </EmptyState>
      ) : (
        <div className={GRID}>
          {data.map((listing, i) => (
            <Reveal key={listing._id} delay={(i % 4) * 0.06} className="h-full">
              <ListingCard listing={listing} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}

const STEPS = [
  { icon: UserPlus, title: "Create your account", text: "Join as a buyer or a seller. Sellers are verified by our team first." },
  { icon: Tag, title: "List or browse", text: "Post your product with photos, or search by price, condition and city." },
  { icon: CreditCard, title: "Pay securely", text: "Pay online by card. We confirm every payment before an order is placed." },
  { icon: PackageCheck, title: "Receive and review", text: "Confirm delivery, then leave a review to help the next buyer." },
];

export function HowItWorks() {
  return (
    <section className="bg-base-100 py-16">
      <div className="shell">
        <SectionHeading title="How Bechedaw.com works" />
        <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title}>
              <Reveal delay={i * 0.08}>
                <div className="flex items-center gap-3">
                  <span className="grid size-13 place-items-center rounded-box bg-primary text-primary-content">
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <span className="font-display text-4xl font-bold text-base-300">{i + 1}</span>
                </div>
                <h3 className="mt-4 text-xl">{title}</h3>
                <p className="mt-1.5 text-muted">{text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function PopularCategories() {
  const { data, error, refetch } = useCategories();
  return (
    <section className="shell py-16">
      <SectionHeading title="Popular categories" action={<SeeAll href="/categories">All categories</SeeAll>} />
      {error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !data ? (
        <CategoryGridSkeleton />
      ) : (
        <div className={CATEGORY_GRID}>
          {data.slice(0, 6).map((category, i) => (
            <Reveal key={category._id} delay={(i % 3) * 0.06} className="h-full">
              <CategoryCard category={category} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}

const REASONS = [
  { icon: BadgeCheck, title: "Verified Sellers", text: "Every seller applies and is approved by an admin before their first listing." },
  { icon: ScanSearch, title: "Moderated Listings", text: "We review each listing before it goes live, and again when it changes." },
  { icon: CreditCard, title: "Secure Payments", text: "Card payments run through Stripe and are checked on our server." },
  { icon: MessagesSquare, title: "Community Reviews", text: "Only people who received their order can rate the seller." },
  { icon: MessageCircle, title: "AI Shopping Assistant", text: "Describe what you need. It searches real listings and never makes one up." },
];

export function WhyChoose() {
  return (
    <section className="bg-primary py-16 text-primary-content">
      <div className="shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <h2 className="text-4xl sm:text-5xl">Why choose Bechedaw.com?</h2>
          <p className="mt-4 max-w-md text-lg text-primary-content/85">
            Buying from strangers in a group chat is a gamble. We built the checks that a chat cannot give you.
          </p>
        </Reveal>
        <ul className="divide-y divide-white/20 border-y border-white/20">
          {REASONS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4 py-5">
              <Icon className="mt-0.5 size-6 shrink-0 text-secondary" aria-hidden />
              <div>
                <h3 className="text-xl">{title}</h3>
                <p className="mt-1 text-primary-content/85">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Real reviews from delivered orders. The section is left out until there are some. */
export function Testimonials() {
  const { data } = useQuery({ queryKey: ["testimonials"], queryFn: () => publicApi<Review[]>("/reviews/testimonials") });
  if (!data?.length) return null;
  return (
    <section className="shell py-16">
      <SectionHeading title="What buyers say">Reviews from delivered orders.</SectionHeading>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {data.slice(0, 6).map((review, i) => (
          <Reveal key={review._id} delay={(i % 3) * 0.06} className="h-full">
            <figure className="panel flex h-full flex-col p-6">
              <Stars rating={review.rating} />
              <blockquote className="mt-3 flex-1">{review.comment}</blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <Avatar name={review.reviewer?.name ?? "Buyer"} src={review.reviewer?.profileImage} />
                <span className="min-w-0">
                  <span className="block font-semibold">{review.reviewer?.name ?? "Former member"}</span>
                  <span className="block truncate text-sm text-muted">Bought {review.order?.title}</span>
                </span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function SellCta() {
  return (
    <section className="shell">
      <Reveal>
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-box bg-secondary px-6 py-10 text-secondary-content sm:px-12">
          <div className="max-w-xl">
            <h2 className="text-3xl sm:text-4xl">Something at home you never use?</h2>
            <p className="mt-2 text-lg">Take a few photos, set your price and let someone else enjoy it. Listing is free.</p>
          </div>
          <Link href="/become-seller" className="btn btn-neutral btn-lg">
            Start Selling
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
