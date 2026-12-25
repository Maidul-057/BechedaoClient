"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { Pagination } from "@/components/ui/pagination";
import { ErrorState, RowsSkeleton } from "@/components/ui/states";
import { api } from "@/lib/api";
import type { Page } from "@/lib/types";

interface Props<T, P extends Page<T>> {
  /** The path is also the cache key. The first segment groups related queries for invalidation. */
  path: string;
  empty: ReactNode;
  onPage: (page: number) => void;
  children: (items: T[], data: P) => ReactNode;
}

/** Loads one page of rows and handles loading, error, empty and pagination states the same way everywhere. */
export function QueryPage<T, P extends Page<T> = Page<T>>({ path, empty, onPage, children }: Props<T, P>) {
  const group = path.split(/[/?]/)[1];
  const { data, error, refetch, isPlaceholderData } = useQuery({
    queryKey: [group, path],
    queryFn: () => api<P>(path),
    placeholderData: keepPreviousData,
  });
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!data) return <RowsSkeleton />;
  if (data.items.length === 0) return empty;
  return (
    <div className={`transition-opacity ${isPlaceholderData ? "opacity-50" : ""}`} aria-busy={isPlaceholderData}>
      {children(data.items, data)}
      <Pagination page={data.page} totalPages={data.totalPages} onChange={onPage} />
    </div>
  );
}
