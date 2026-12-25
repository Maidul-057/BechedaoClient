import type { Metadata } from "next";
import { ListingDetailsView } from "@/components/listings/listing-details";
import { API_URL } from "@/lib/api";
import type { ListingDetails } from "@/lib/types";

/** Gives shared links the product's own title and photo. Falls back quietly if the API is slow. */
export async function generateMetadata({ params }: PageProps<"/listings/[id]">): Promise<Metadata> {
  const { id } = await params;
  try {
    const response = await fetch(`${API_URL}/api/listings/${encodeURIComponent(id)}`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return { title: "Listing" };
    const listing = (await response.json()) as ListingDetails;
    const image = listing.images[0];
    return {
      title: listing.title,
      description: listing.description.slice(0, 155),
      openGraph: { title: listing.title, images: [image.startsWith("/") ? `${API_URL}${image}` : image] },
    };
  } catch {
    return { title: "Listing" };
  }
}

export default async function ListingPage({ params }: PageProps<"/listings/[id]">) {
  const { id } = await params;
  return <ListingDetailsView id={id} />;
}
