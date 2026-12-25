import type { Condition } from "@/lib/types";
import { conditionLabel } from "@/lib/format";

const TONES = {
  neutral: "bg-base-200 text-base-content border-base-300",
  green: "bg-success/10 text-success border-success/25",
  amber: "bg-warning/10 text-warning border-warning/25",
  red: "bg-error/10 text-error border-error/25",
  blue: "bg-info/10 text-info border-info/25",
} as const;

const STATUS_TONE: Record<string, keyof typeof TONES> = {
  pending: "amber",
  unpaid: "amber",
  requested: "amber",
  approved: "green",
  active: "green",
  paid: "green",
  delivered: "green",
  confirmed: "blue",
  shipped: "blue",
  sold: "neutral",
  refunded: "neutral",
  cancelled: "neutral",
  rejected: "red",
  failed: "red",
  banned: "red",
  suspended: "red",
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap capitalize ${TONES[STATUS_TONE[status] ?? "neutral"]}`}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {label ?? (status === "approved" ? "Approved" : status)}
    </span>
  );
}

export function ConditionBadge({ condition }: { condition: Condition }) {
  return (
    <span className="rounded-md bg-neutral px-2 py-1 text-xs font-semibold text-neutral-content">{conditionLabel(condition)}</span>
  );
}
