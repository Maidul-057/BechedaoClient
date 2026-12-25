import { ShieldX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Unauthorized" };

export default function UnauthorizedPage() {
  return (
    <div className="shell flex flex-col items-center py-24 text-center">
      <ShieldX className="size-14 text-error" strokeWidth={1.5} aria-hidden />
      <h1 className="mt-4 text-4xl">You do not have access to this page</h1>
      <p className="mt-3 max-w-md text-muted">It belongs to a different type of account. Go to your own dashboard or return home.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">
          Back to Home
        </Link>
        <Link href="/dashboard" className="btn btn-outline btn-primary">
          My dashboard
        </Link>
      </div>
    </div>
  );
}
