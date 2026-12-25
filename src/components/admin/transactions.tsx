"use client";

import { PaymentHistory } from "@/components/dashboard/payment-history";
import { Stat, StatGrid } from "@/components/dashboard/stat";
import { taka } from "@/lib/format";

export function Transactions() {
  return (
    <PaymentHistory
      scope="manage"
      title="Manage Transactions"
      intro="Every payment attempt across the platform."
      summary={(totals) => (
        <StatGrid>
          <Stat label="Revenue" value={taka(totals.paid?.amount ?? 0)} note={`${totals.paid?.count ?? 0} paid`} />
          <Stat label="Refunded" value={taka(totals.refunded?.amount ?? 0)} note={`${totals.refunded?.count ?? 0} refunds`} />
          <Stat label="In progress" value={totals.pending?.count ?? 0} note="Payment page open" />
          <Stat label="Failed" value={totals.failed?.count ?? 0} note="Cancelled or expired" />
        </StatGrid>
      )}
    />
  );
}
