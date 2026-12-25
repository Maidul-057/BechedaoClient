import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-base-100">
      <div className="awning" aria-hidden />
      <main className="shell flex flex-1 flex-col items-center justify-center py-16 text-center">
        <Logo />
        <p className="price-tag mt-10 h-24! pr-8! pl-14! text-6xl!">404</p>
        <h1 className="mt-6 text-4xl">This page has been sold, moved or never existed</h1>
        <p className="mt-3 max-w-md text-muted">Check the address, or head back and keep looking.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary">
            Back to Home
          </Link>
          <Link href="/listings" className="btn btn-outline btn-primary">
            Browse Listings
          </Link>
        </div>
      </main>
    </div>
  );
}
