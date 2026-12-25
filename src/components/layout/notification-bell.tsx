"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { Notice } from "@/lib/types";

export function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const { data, error } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => api<{ items: Notice[]; unread: number }>("/notifications"),
    refetchInterval: 60_000,
  });
  const markRead = useMutation({
    mutationFn: () => api("/notifications/read", { method: "PATCH" }),
    onSuccess: () => queryClient.setQueryData(["notifications"], data && { ...data, unread: 0 }),
  });

  useEffect(() => {
    if (!isOpen) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !ref.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, [isOpen]);

  const unread = data?.unread ?? 0;
  return (
    <div ref={ref} className="sm:relative">
      <button
        type="button"
        className="btn btn-ghost btn-circle relative"
        aria-expanded={isOpen}
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen && unread) markRead.mutate();
        }}
      >
        <Bell className="size-5" aria-hidden />
        {unread > 0 && (
          <span className="absolute top-1 right-1 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-accent px-1 text-[0.68rem] font-bold text-accent-content">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      {isOpen && (
        <div className="absolute inset-x-4 z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-box border border-base-300 bg-base-100 shadow-card sm:inset-x-auto sm:right-0 sm:w-96">
          <h2 className="sticky top-0 border-b border-base-300 bg-base-100 px-4 py-3 text-lg">Notifications</h2>
          {error ? (
            <p className="p-6 text-center text-muted">{error.message}</p>
          ) : !data?.items.length ? (
            <p className="p-6 text-center text-muted">{data ? "Nothing here yet." : "Loading"}</p>
          ) : (
            <ul className="divide-y divide-base-300">
              {data.items.map((item) => {
                const body = (
                  <>
                    <p className="flex items-center gap-2 font-semibold">
                      {!item.isRead && <span className="size-2 shrink-0 rounded-full bg-accent" aria-label="New" />}
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-sm break-words text-muted">{item.message}</p>
                    <p className="mt-1 text-xs text-muted">{formatDateTime(item.createdAt)}</p>
                  </>
                );
                return (
                  <li key={item._id}>
                    {item.link ? (
                      <Link href={item.link} className="block px-4 py-3 hover:bg-base-200" onClick={() => setIsOpen(false)}>
                        {body}
                      </Link>
                    ) : (
                      <div className="px-4 py-3">{body}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
