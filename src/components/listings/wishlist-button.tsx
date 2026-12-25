"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import type { Account } from "@/lib/types";

/** The full account record. Shared by the wishlist, profile and checkout. */
export function useAccount() {
  const { data: session } = useSession();
  return useQuery({ queryKey: ["me"], queryFn: () => api<Account>("/users/me"), enabled: Boolean(session) });
}

export function WishlistButton({ listingId, className = "", withLabel }: { listingId: string; className?: string; withLabel?: boolean }) {
  const { data: session, isPending } = useSession();
  const { data: account } = useAccount();
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const isSaved = Boolean(account?.wishlist?.includes(listingId));

  const toggle = useMutation({
    mutationFn: () => api<{ message: string }>(`/users/me/wishlist/${listingId}`, { method: isSaved ? "DELETE" : "PUT" }),
    onSuccess: ({ message }) => {
      toast.success(message);
      queryClient.setQueryData<Account>(["me"], (old) =>
        old && {
          ...old,
          wishlist: isSaved ? old.wishlist?.filter((id) => id !== listingId) : [...(old.wishlist ?? []), listingId],
        },
      );
      void queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      void queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });

  if (isPending || session?.user.role === "admin") return null;
  const label = isSaved ? "Saved" : "Save for later";
  return (
    <button
      type="button"
      aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={isSaved}
      disabled={toggle.isPending}
      className={`btn ${withLabel ? "btn-outline btn-primary" : "btn-circle btn-sm border-base-300 bg-base-100"} ${className}`}
      onClick={() => {
        if (session) toggle.mutate();
        else router.push(`/login?next=${encodeURIComponent(pathname)}`);
      }}
    >
      <Heart className={`size-4 ${isSaved ? "fill-accent text-accent" : ""}`} aria-hidden />
      {withLabel && label}
    </button>
  );
}
