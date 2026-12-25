"use client";

import { Star } from "lucide-react";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Field, SubmitButton } from "@/components/ui/field";
import type { Order } from "@/lib/types";
import { useAction } from "@/lib/use-action";

export function ReviewDialog({ order, onClose }: { order: Order; onClose: () => void }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [showErrors, setShowErrors] = useState(false);
  const submit = useAction(onClose);
  const ratingError = rating === 0 ? "Choose a rating." : undefined;
  const commentError = comment.trim().length < 10 ? "Write at least 10 characters." : undefined;

  return (
    <Dialog title="Leave a review" onClose={onClose}>
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          setShowErrors(true);
          if (ratingError || commentError) return;
          submit.mutate({ path: "/reviews", method: "POST", body: { orderId: order._id, rating, comment } });
        }}
      >
        <p className="text-muted">How was buying “{order.listingSnapshot.title}”?</p>
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">Rating</legend>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                aria-pressed={rating === value}
                onClick={() => setRating(value)}
                className="cursor-pointer rounded p-1"
              >
                <Star className={`size-8 ${value <= rating ? "fill-secondary text-secondary" : "text-muted/50"}`} aria-hidden />
              </button>
            ))}
          </div>
          {showErrors && ratingError && <p className="mt-1 text-sm font-medium text-error">{ratingError}</p>}
        </fieldset>
        <Field label="Your review" error={showErrors ? commentError : undefined}>
          <textarea rows={4} maxLength={600} className="textarea w-full" value={comment} onChange={(event) => setComment(event.target.value)} />
        </Field>
        <div className="flex justify-end">
          <SubmitButton busy={submit.isPending}>Post review</SubmitButton>
        </div>
      </form>
    </Dialog>
  );
}
