import { ArrowRight, MapPin } from "lucide-react";
import Link from "next/link";
import { ConditionBadge } from "@/components/ui/badges";
import { Photo } from "@/components/ui/photo";
import { taka } from "@/lib/format";
import type { Listing } from "@/lib/types";
import { WishlistButton } from "./wishlist-button";

export const GRID = "grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

export function ListingCard({ listing }: { listing: Listing }) {
  const href = `/listings/${listing._id}`;
  return (
    <article className="group panel relative flex h-full flex-col overflow-hidden shadow-card transition-transform duration-200 hover:-translate-y-1">
      <div className="relative aspect-4/3 bg-base-300">
        <Photo
          src={listing.images[0]}
          alt={listing.title}
          sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute top-3 left-3">
          <ConditionBadge condition={listing.condition} />
        </span>
      </div>
      <WishlistButton listingId={listing._id} className="absolute top-2 right-2 z-10" />
      <div className="flex flex-1 flex-col p-4">
        <span className="price-tag -mt-8 self-start shadow-sm">{taka(listing.price)}</span>
        <p className="mt-3 text-sm font-medium text-primary">{listing.category?.name ?? "Uncategorised"}</p>
        <h3 className="mt-0.5 line-clamp-1 text-lg">{listing.title}</h3>
        <p className="mt-1 line-clamp-2 min-h-10 text-sm text-muted">{listing.description}</p>
        <p className="mt-3 flex items-center gap-1.5 text-sm text-muted">
          <MapPin className="size-4 shrink-0" aria-hidden /> <span className="truncate">{listing.location}</span>
        </p>
        <Link href={href} className="btn btn-outline btn-primary mt-4 w-full">
          View Details <ArrowRight className="size-4" aria-hidden />
          <span className="sr-only">: {listing.title}</span>
        </Link>
      </div>
    </article>
  );
}

export function ListingGridSkeleton({ count = 8, className = GRID }: { count?: number; className?: string }) {
  return (
    <div className={className} role="status" aria-label="Loading listings">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="panel overflow-hidden">
          <div className="skeleton aspect-4/3 rounded-none" />
          <div className="space-y-3 p-4">
            <div className="skeleton h-6 w-28" />
            <div className="skeleton h-5 w-4/5" />
            <div className="skeleton h-10 w-full" />
            <div className="skeleton h-4 w-1/2" />
            <div className="skeleton h-11 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
