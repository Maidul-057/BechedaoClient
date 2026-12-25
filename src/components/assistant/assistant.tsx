"use client";

import { useMutation } from "@tanstack/react-query";
import { MessageCircle, RotateCw, SendHorizontal, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Photo } from "@/components/ui/photo";
import { publicApi } from "@/lib/api";
import { conditionLabel, taka } from "@/lib/format";
import type { Listing } from "@/lib/types";

interface Message {
  role: "user" | "assistant";
  text: string;
  listings?: Listing[];
}

const SUGGESTIONS = ["I need a used iPhone under 30,000 BDT in Dhaka", "Show me furniture under 10,000", "How do payments and refunds work?"];
/** The API accepts at most 20 messages, so older ones are left out. */
const HISTORY = 12;

export function Assistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const ask = useMutation({
    mutationFn: (history: Message[]) =>
      publicApi<{ reply: string; listings: Listing[] }>("/assistant/chat", {
        method: "POST",
        body: { messages: history.slice(-HISTORY).map(({ role, text }) => ({ role, text })) },
      }),
    onSuccess: ({ reply, listings }) => setMessages((old) => [...old, { role: "assistant", text: reply, listings }]),
  });

  useEffect(() => {
    // Braces matter: newer browsers return a promise here, and React would treat it as a cleanup function.
    void endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages, ask.isPending, ask.error]);
  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || ask.isPending) return;
    // After a failure the last question is still unanswered. Replace it rather than stack two in a row.
    const settled = messages.at(-1)?.role === "user" ? messages.slice(0, -1) : messages;
    const next: Message[] = [...settled, { role: "user", text: trimmed }];
    setMessages(next);
    setDraft("");
    ask.mutate(next);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close Bechedaw Assistant" : "Ask Assistant"}
        className="btn btn-primary fixed right-4 bottom-4 z-50 h-14 rounded-full px-5 shadow-lg sm:right-6 sm:bottom-6"
      >
        {isOpen ? <X className="size-6" aria-hidden /> : <MessageCircle className="size-6" aria-hidden />}
        <span className="hidden sm:inline">{isOpen ? "Close" : "Ask Assistant"}</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.section
            role="dialog"
            aria-label="Bechedaw Assistant"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.18 }}
            onKeyDown={(event) => event.key === "Escape" && setIsOpen(false)}
            className="fixed inset-x-3 bottom-21 z-50 flex h-[min(36rem,calc(100dvh-7rem))] flex-col overflow-hidden rounded-box border border-base-300 bg-base-100 shadow-2xl sm:right-6 sm:bottom-24 sm:left-auto sm:w-100"
          >
            <header className="bg-primary px-5 py-4 text-primary-content">
              <h2 className="text-xl">Bechedaw Assistant</h2>
              <p className="text-sm text-primary-content/85">Finds items that are on sale right now</p>
            </header>

            <div className="flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
              {messages.length === 0 && (
                <div className="space-y-3">
                  <p>Tell me what you need, your budget and your city. I can also explain how buying and selling works here.</p>
                  {SUGGESTIONS.map((text) => (
                    <button
                      key={text}
                      type="button"
                      onClick={() => send(text)}
                      className="block w-full cursor-pointer rounded-field border border-base-300 px-3 py-2.5 text-left text-sm font-medium hover:border-primary hover:text-primary"
                    >
                      {text}
                    </button>
                  ))}
                </div>
              )}
              {messages.map((message, i) => (
                <div key={i} className={message.role === "user" ? "flex justify-end" : ""}>
                  <p
                    className={`w-fit max-w-[88%] rounded-box px-4 py-2.5 text-[0.95rem] break-words whitespace-pre-wrap ${message.role === "user" ? "bg-primary text-primary-content" : "bg-base-200"}`}
                  >
                    {message.text}
                  </p>
                  {message.listings?.map((listing) => (
                    <ResultCard key={listing._id} listing={listing} onOpen={() => setIsOpen(false)} />
                  ))}
                </div>
              ))}
              {ask.isPending && (
                <p className="flex w-fit items-center gap-2 rounded-box bg-base-200 px-4 py-3 text-sm text-muted" role="status">
                  <span className="loading loading-dots loading-sm text-primary" /> Looking through listings
                </p>
              )}
              {ask.error && (
                <div role="alert" className="rounded-box border border-error/30 bg-error/8 p-3 text-sm">
                  <p>{ask.error.message}</p>
                  <div className="mt-2 flex gap-2">
                    <button type="button" className="btn btn-sm btn-primary" onClick={() => ask.mutate(messages)}>
                      <RotateCw className="size-3.5" aria-hidden /> Try again
                    </button>
                    <Link href="/listings" className="btn btn-sm btn-ghost" onClick={() => setIsOpen(false)}>
                      Browse listings
                    </Link>
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            <form
              className="flex items-end gap-2 border-t border-base-300 p-3"
              onSubmit={(event) => {
                event.preventDefault();
                send(draft);
              }}
            >
              <textarea
                ref={inputRef}
                rows={1}
                value={draft}
                maxLength={500}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    send(draft);
                  }
                }}
                placeholder="What are you looking for?"
                aria-label="Message"
                className="textarea min-h-11 flex-1 resize-none"
              />
              <button type="submit" className="btn btn-primary btn-square" disabled={!draft.trim() || ask.isPending} aria-label="Send">
                <SendHorizontal className="size-5" aria-hidden />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}

function ResultCard({ listing, onOpen }: { listing: Listing; onOpen: () => void }) {
  return (
    <Link
      href={`/listings/${listing._id}`}
      onClick={onOpen}
      className="mt-2 flex max-w-[88%] items-center gap-3 rounded-box border border-base-300 p-2 hover:border-primary"
    >
      <span className="relative size-16 shrink-0 overflow-hidden rounded-field bg-base-300">
        <Photo src={listing.images[0]} alt="" sizes="64px" />
      </span>
      <span className="min-w-0">
        <span className="line-clamp-1 font-semibold">{listing.title}</span>
        <span className="block font-display font-bold text-primary">{taka(listing.price)}</span>
        <span className="block truncate text-xs text-muted">
          {conditionLabel(listing.condition)}, {listing.location}
        </span>
      </span>
    </Link>
  );
}
