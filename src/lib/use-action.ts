"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "./api";

interface Request {
  path: string;
  method: "POST" | "PATCH" | "DELETE";
  body?: unknown;
}

/** Sends one change, shows the API's message, and refreshes everything on screen. Errors toast globally. */
export function useAction(onDone?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ path, ...options }: Request) => api<{ message: string }>(path, options),
    onSuccess: ({ message }) => {
      toast.success(message);
      onDone?.();
      return queryClient.invalidateQueries();
    },
  });
}
