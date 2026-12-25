"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="shell flex min-h-dvh flex-col items-center justify-center text-center">
      <h1 className="text-4xl">Something went wrong</h1>
      <p className="mt-3 max-w-md text-muted">This page could not be shown. Try again, or return to the homepage.</p>
      <div className="mt-7 flex gap-3">
        <button type="button" className="btn btn-primary" onClick={reset}>
          Try again
        </button>
        <Link href="/" className="btn btn-outline btn-primary">
          Back to Home
        </Link>
      </div>
    </main>
  );
}
