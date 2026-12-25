"use client";

import Image, { type ImageLoaderProps } from "next/image";
import { mediaUrl } from "@/lib/format";

/** Unsplash resizes its own photos. Files on our API are already compressed at upload. */
function loader({ src, width }: ImageLoaderProps) {
  if (!src.startsWith("https://images.unsplash.com/")) return src;
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.delete("h");
  return url.toString();
}

interface Props {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}

/** Fills its parent, which must be positioned and have a size. */
export function Photo({ src, alt, sizes, className = "", priority }: Props) {
  const url = mediaUrl(src);
  return (
    <Image
      fill
      src={url}
      alt={alt}
      sizes={sizes}
      loader={loader}
      unoptimized={!url.startsWith("https://images.unsplash.com/")}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      className={`object-cover ${className}`}
    />
  );
}
