"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, BadgeCheck, CalendarDays, Eye, MapPin, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { ConditionBadge } from "@/components/ui/badges";
import { Photo } from "@/components/ui/photo";
import { Stars } from "@/components/ui/stars";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { ApiError, publicApi, qs } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { CONDITIONS, formatDate, sellerName, taka } from "@/lib/format";
import type { Listing, ListingDetails, Page, Review } from "@/lib/types";
import { GRID, ListingCard } from "./listing-card";
import { WishlistButton } from "./wishlist-button";

export function ListingDetailsView({ id }: { id: string }) {
  const { data: listing, error, refetch } = useQuery({
    queryKey: ["listing", id],
    queryFn: () => publicApi<ListingDetails>(`/listings/${id}`),
  });

  useEffect(() => {
    // Counting a view must never get in the way of the page.
    publicApi(`/listings/${id}/view`, { method: "POST" }).catch(() => {});
  }, [id]);

  if (error) {
    const isMissing = error instanceof ApiError && (error.status === 404 || error.status === 400);
    return (
      <div className="shell py-16">
        {isMissing ? (
          <EmptyState
            title="This listing is not available"
            action={
              <Link href="/listings" className="btn btn-primary">
                Browse Listings
              </Link>
            }
          >
            It may have been removed by the seller or is waiting for review.
          </EmptyState>
        ) : (
          <ErrorState error={error} onRetry={refetch} />
        )}
      </div>
    );
  }
  if (!listing) return <DetailsSkeleton />;

  const facts = [
    { icon: MapPin, label: listing.location },
    { icon: CalendarDays, label: `Listed ${formatDate(listing.createdAt)}` },
    { icon: Eye, label: `${listing.views} views` },
  ];

  return (
    <div className="shell py-8">
      <Link href="/listings" className="link-quiet mb-5 inline-flex items-center gap-1.5 text-sm">
        <ArrowLeft className="size-4" aria-hidden /> Back to listings
      </Link>
      <div className="grid items-start gap-8 lg:grid-cols-[1.25fr_1fr]">
        <Gallery images={listing.images} title={listing.title} />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <ConditionBadge condition={listing.condition} />
            {listing.category && (
              <Link href={`/categories/${listing.category._id}`} className="link-quiet text-sm">
                {listing.category.name}
              </Link>
            )}
          </div>
          <h1 className="mt-3 text-4xl">{listing.title}</h1>
          <p className="price-tag mt-5 h-12! pl-9! text-3xl!">{taka(listing.price)}</p>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
            {facts.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-1.5">
                <Icon className="size-4" aria-hidden /> {label}
              </li>
            ))}
          </ul>
          <BuyActions listing={listing} />
          <SellerPanel listing={listing} />
        </div>
      </div>
      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1.25fr_1fr]">
        <section>
          <h2 className="text-2xl">Description</h2>
          <p className="mt-3 max-w-prose leading-relaxed whitespace-pre-line">{listing.description}</p>
          <p className="mt-4 text-sm text-muted">
            Condition: {CONDITIONS.find((item) => item.value === listing.condition)?.hint.toLowerCase()}.
          </p>
        </section>
        <SellerReviews sellerId={listing.sellerId} />
      </div>
      {listing.category && <Similar categoryId={listing.category._id} exceptId={listing._id} />}
    </div>
  );
}

function Gallery({ images, title }: { images: string[]; title: string }) {
  const [index, setIndex] = useState(0);
  return (
    <div>
      <div className="panel relative aspect-4/3 overflow-hidden bg-base-300">
        <Photo src={images[index] ?? images[0]} alt={title} sizes="(min-width: 1024px) 55vw, 100vw" priority />
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-3">
          {images.map((image, i) => (
            <button
              key={image}
              type="button"
              aria-label={`Show photo ${i + 1}`}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className={`relative aspect-4/3 cursor-pointer overflow-hidden rounded-field border-2 ${i === index ? "border-primary" : "border-transparent"}`}
            >
              <Photo src={image} alt="" sizes="120px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function BuyActions({ listing }: { listing: ListingDetails }) {
  const { data: session } = useSession();
  if (listing.status === "sold") {
    return <p className="mt-6 rounded-box bg-base-300 p-4 font-semibold">This item has been sold.</p>;
  }
  if (session?.user.id === listing.sellerId) {
    return (
      <Link href={`/dashboard/seller/listings/${listing._id}/edit`} className="btn btn-primary btn-lg mt-6 w-full">
        Edit your listing
      </Link>
    );
  }
  if (session?.user.role === "admin") {
    return <p className="mt-6 rounded-box bg-base-300 p-4 text-sm">Admin accounts cannot buy. Use a buyer account to place an order.</p>;
  }
  return (
    <div className="mt-6">
      <div className="grid gap-3 sm:grid-cols-2">
        <Link href={`/checkout/${listing._id}`} className="btn btn-primary btn-lg">
          Buy Now
        </Link>
        <WishlistButton listingId={listing._id} withLabel className="btn-lg" />
      </div>
      {listing.isReserved && (
        <p className="mt-3 text-sm font-medium text-warning">Another buyer is paying for this right now. It may be sold in a few minutes.</p>
      )}
      <p className="mt-3 flex items-center gap-2 text-sm text-muted">
        <ShieldCheck className="size-4 text-primary" aria-hidden /> Paid securely with Stripe. Refunds are reviewed by our team.
      </p>
    </div>
  );
}

function SellerPanel({ listing: { seller, trust } }: { listing: ListingDetails }) {
  if (!seller) return null;
  return (
    <section className="panel mt-6 p-5" aria-label="Seller">
      <div className="flex items-center gap-3">
        <Avatar name={sellerName(seller)} src={seller.profileImage} size={48} />
        <div>
          <p className="flex items-center gap-1.5 font-semibold">
            {sellerName(seller)} <BadgeCheck className="size-4 text-primary" aria-label="Verified seller" />
          </p>
          <p className="text-sm text-muted">Member since {formatDate(seller.createdAt)}</p>
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-base-300 pt-4 text-sm">
        <div>
          <dt className="text-muted">Trust score</dt>
          <dd className="mt-0.5 flex items-center gap-2 font-semibold">
            {trust.rating === null ? (
              "No reviews yet"
            ) : (
              <>
                {trust.rating.toFixed(1)} <Stars rating={trust.rating} size={14} />
                <span className="font-normal text-muted">({trust.reviewCount})</span>
              </>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Completed sales</dt>
          <dd className="mt-0.5 font-semibold">{trust.soldCount}</dd>
        </div>
      </dl>
    </section>
  );
}

function SellerReviews({ sellerId }: { sellerId: string }) {
  const { data } = useQuery({
    queryKey: ["reviews", "seller", sellerId],
    queryFn: () => publicApi<Page<Review>>(`/reviews/seller/${sellerId}?limit=3`),
  });
  return (
    <section>
      <h2 className="text-2xl">Seller reviews</h2>
      {!data ? (
        <div className="skeleton mt-3 h-28" />
      ) : data.items.length === 0 ? (
        <p className="mt-3 text-muted">This seller has no reviews yet.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {data.items.map((review) => (
            <li key={review._id} className="panel p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold">{review.reviewer?.name ?? "Former member"}</span>
                <Stars rating={review.rating} size={14} />
              </div>
              <p className="mt-1.5 text-sm">{review.comment}</p>
              <p className="mt-1.5 text-xs text-muted">{formatDate(review.createdAt)}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Similar({ categoryId, exceptId }: { categoryId: string; exceptId: string }) {
  const query = qs({ category: categoryId, sort: "popular", limit: 5 });
  const { data } = useQuery({ queryKey: ["listings", query], queryFn: () => publicApi<Page<Listing>>(`/listings${query}`) });
  const items = data?.items.filter((item) => item._id !== exceptId).slice(0, 4) ?? [];
  if (items.length === 0) return null;
  return (
    <section className="mt-14">
      <h2 className="mb-5 text-2xl">More like this</h2>
      <div className={GRID}>
        {items.map((item) => (
          <ListingCard key={item._id} listing={item} />
        ))}
      </div>
    </section>
  );
}

function DetailsSkeleton() {
  return (
    <div className="shell grid gap-8 py-16 lg:grid-cols-[1.25fr_1fr]" role="status" aria-label="Loading listing">
      <div className="skeleton aspect-4/3 rounded-box" />
      <div className="space-y-4">
        <div className="skeleton h-6 w-28" />
        <div className="skeleton h-12 w-full" />
        <div className="skeleton h-12 w-40" />
        <div className="skeleton h-14 w-full" />
        <div className="skeleton h-40 w-full rounded-box" />
      </div>
    </div>
  );
}
