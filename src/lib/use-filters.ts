"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

/** Keeps filters in the URL, so results can be shared, bookmarked and survive a refresh. */
export function useFilters<K extends string>(...keys: K[]) {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const values = Object.fromEntries(keys.map((key) => [key, params.get(key) ?? ""])) as Record<K, string>;
  const page = Math.max(1, Number(params.get("page")) || 1);

  function update(changes: Record<string, string>, scroll: boolean) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const text = next.toString();
    router.push(text ? `${pathname}?${text}` : pathname, { scroll });
  }

  return {
    values,
    page,
    /** Any filter change goes back to page one. */
    set: (changes: Partial<Record<K, string>>) => update({ ...(changes as Record<string, string>), page: "" }, false),
    setPage: (number: number) => update({ page: number > 1 ? String(number) : "" }, true),
    clear: () => router.push(pathname, { scroll: false }),
  };
}
