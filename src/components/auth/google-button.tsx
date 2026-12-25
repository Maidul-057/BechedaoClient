"use client";

import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

export function GoogleButton({ next }: { next: string }) {
  const [busy, setBusy] = useState(false);
  if (process.env.NEXT_PUBLIC_GOOGLE_LOGIN !== "true") return null;
  return (
    <>
      <div className="divider my-5 text-sm text-muted">or</div>
      <button
        type="button"
        disabled={busy}
        className="btn w-full border-base-300 bg-base-100"
        onClick={async () => {
          setBusy(true);
          const { error } = await authClient.signIn.social({ provider: "google", callbackURL: next, errorCallbackURL: "/login" });
          if (error) {
            toast.error(error.message ?? "Google login failed. Please try again.");
            setBusy(false);
          }
        }}
      >
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
          <path fill="#4285F4" d="M23.500 12.300c0-.8-.1-1.600-.2-2.300H12v4.500h6.500a5.500 5.500 0 0 1-2.400 3.600v3h3.900c2.200-2.100 3.500-5.100 3.500-8.800z" />
          <path fill="#34A853" d="M12 24c3.200 0 6-1.100 8-2.900l-3.900-3c-1.100.7-2.500 1.200-4.100 1.200-3.100 0-5.800-2.100-6.700-5H1.300v3.100A12 12 0 0 0 12 24z" />
          <path fill="#FBBC05" d="M5.300 14.300a7.200 7.200 0 0 1 0-4.600V6.600h-4a12 12 0 0 0 0 10.800z" />
          <path fill="#EA4335" d="M12 4.800c1.800 0 3.300.6 4.600 1.800L20 3.200A12 12 0 0 0 1.300 6.600l4 3.100c.9-2.900 3.600-4.900 6.700-4.900z" />
        </svg>
        Continue with Google
      </button>
    </>
  );
}
