"use client";

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { Toaster, toast } from "sonner";
import { ApiError } from "@/lib/api";
import { takeWelcome } from "@/lib/enter";

const WAKING = "api-waking";

/** The free API server sleeps when nobody visits. While it starts, calls fail or get a gateway error. */
const isWaking = (error: Error) => error instanceof ApiError && [0, 502, 503, 504].includes(error.status);

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            // Retrying will not fix a 4xx answer.
            retry: (count, error) => {
              if (!isWaking(error)) return count < 2 && !(error instanceof ApiError && error.status >= 400 && error.status < 500);
              if (count === 1) toast.loading("The server is waking up. This can take up to a minute.", { id: WAKING });
              // Every three seconds, for about a minute.
              if (count < 20) return true;
              toast.dismiss(WAKING);
              return false;
            },
            retryDelay: (count, error) => (isWaking(error) ? 3_000 : 1_000 * 2 ** count),
          },
        },
        queryCache: new QueryCache({ onSuccess: () => void toast.dismiss(WAKING) }),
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
