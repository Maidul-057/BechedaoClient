import type { ReactNode } from "react";

export function StatGrid({ children }: { children: ReactNode }) {
  return <dl className="grid gap-px overflow-hidden rounded-box border border-base-300 bg-base-300 sm:grid-cols-2 xl:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">{children}</dl>;
}

export function Stat({ label, value, note }: { label: string; value: ReactNode; note?: ReactNode }) {
  return (
    <div className="bg-base-100 p-5">
      <dt className="text-sm font-medium text-muted">{label}</dt>
      <dd className="mt-1.5 font-display text-4xl leading-none font-bold">{value}</dd>
      {note && <dd className="mt-2 text-sm text-muted">{note}</dd>}
    </div>
  );
}
