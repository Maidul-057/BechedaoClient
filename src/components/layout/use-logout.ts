"use client";

import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { forgetToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

export function useLogout() {
  const queryClient = useQueryClient();
  return async () => {
    const { error } = await authClient.signOut();
    if (error) {
      toast.error("Could not log you out. Please try again.");
      return;
    }
    forgetToken();
    queryClient.clear();
    // A full load, so no private page stays in the router cache.
    window.location.assign("/");
  };
}
