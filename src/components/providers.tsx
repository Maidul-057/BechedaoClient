"use client";

import { MutationCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { Toaster, toast } from "sonner";
import { ApiError } from "@/lib/api";
import { takeWelcome } from "@/lib/enter";

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            // Retrying will not fix a 4xx answer.
            retry: (count, error) => count < 2 && !(error instanceof ApiError && error.status >= 400 && error.status < 500),
          },
        },
        // Every failed action shows its reason, so no form can fail silently.
        mutationCache: new MutationCache({ onError: (error) => void toast.error(error.message) }),
      }),
  );
  useEffect(() => {
    const welcome = takeWelcome();
    if (welcome) toast.success(welcome);
  }, []);
  return (
    <QueryClientProvider client={client}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
      <Toaster position="top-center" richColors closeButton />
    </QueryClientProvider>
  );
}
