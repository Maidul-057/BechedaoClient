"use client";

import { toast } from "sonner";

/** Interface only, as the brief asks. The message says so instead of pretending to subscribe anyone. */
export function NewsletterForm() {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        event.currentTarget.reset();
        toast.info("Our newsletter is not running yet. Check back soon.");
      }}
    >
      <h2 className="mb-2 text-lg">Fresh finds by email</h2>
      <div className="join w-full">
        <input
          type="email"
          required
          placeholder="you@example.com"
          aria-label="Email address"
          className="input join-item w-full text-base-content"
        />
        <button type="submit" className="btn btn-secondary join-item">
          Subscribe
        </button>
      </div>
    </form>
  );
}
