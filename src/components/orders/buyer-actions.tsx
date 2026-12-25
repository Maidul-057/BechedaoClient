"use client";

import { useState } from "react";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { Field, SubmitButton } from "@/components/ui/field";
import type { Order } from "@/lib/types";
import { useAction } from "@/lib/use-action";
import { ReviewDialog } from "./review-dialog";

export type BuyerAction = "deliver" | "review" | "cancel" | "refund";

export function BuyerOrderDialogs({ order, action, onClose }: { order: Order; action: BuyerAction; onClose: () => void }) {
  const run = useAction(onClose);
  const send = (step: string, body?: unknown) => run.mutate({ path: `/orders/mine/${order._id}/${step}`, method: "POST", body });

  if (action === "review") return <ReviewDialog order={order} onClose={onClose} />;
  if (action === "refund") return <RefundDialog busy={run.isPending} onClose={onClose} onSubmit={(reason) => send("refund-request", { reason })} />;
  if (action === "cancel") {
    return (
      <ConfirmDialog title="Cancel this order?" confirmLabel="Cancel order" danger busy={run.isPending} onClose={onClose} onConfirm={() => send("cancel")}>
        “{order.listingSnapshot.title}” will go back to other buyers. You have not been charged.
      </ConfirmDialog>
    );
  }
  return (
    <ConfirmDialog title="Has it arrived?" confirmLabel="Mark as Delivered" busy={run.isPending} onClose={onClose} onConfirm={() => send("deliver")}>
      Only confirm once “{order.listingSnapshot.title}” is in your hands and matches the listing.
    </ConfirmDialog>
  );
}

function RefundDialog({ busy, onSubmit, onClose }: { busy: boolean; onSubmit: (reason: string) => void; onClose: () => void }) {
  const [reason, setReason] = useState("");
  const [showError, setShowError] = useState(false);
  const error = reason.trim().length < 10 ? "Explain the problem in at least 10 characters." : undefined;
  return (
    <Dialog title="Request a refund" onClose={onClose}>
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          setShowError(true);
          if (!error) onSubmit(reason);
        }}
      >
        <Field label="What went wrong?" error={showError ? error : undefined} hint="An admin will read this and decide.">
          <textarea rows={4} maxLength={500} className="textarea w-full" value={reason} onChange={(event) => setReason(event.target.value)} />
        </Field>
        <div className="flex justify-end">
          <SubmitButton busy={busy}>Send request</SubmitButton>
        </div>
      </form>
    </Dialog>
  );
}
