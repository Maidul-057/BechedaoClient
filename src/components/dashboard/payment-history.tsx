"use client";

import type { ReactNode } from "react";
import { StatusBadge } from "@/components/ui/badges";
import { EmptyState, PageHeader } from "@/components/ui/states";
import { qs } from "@/lib/api";
import { formatDate, sellerName, taka } from "@/lib/format";
import type { Page, Payment, PaymentStatus } from "@/lib/types";
import { useFilters } from "@/lib/use-filters";
import { DataTable, type Column } from "./data-table";
import { QueryPage } from "./query-page";
import { FilterSelect, Toolbar } from "./toolbar";

type Totals = Partial<Record<PaymentStatus, { amount: number; count: number }>>;

interface Props {
  scope: "mine" | "sales" | "manage";
  title: string;
  intro: string;
  summary?: (totals: Totals) => ReactNode;
}

export function PaymentHistory({ scope, title, intro, summary }: Props) {
  const { values, page, set, setPage } = useFilters("status");
  const buyer: Column<Payment> = { header: "Buyer", cell: (row) => row.buyer?.name ?? "Unknown" };
  const seller: Column<Payment> = { header: "Seller", cell: (row) => sellerName(row.seller) };
  return (
    <>
      <PageHeader title={title}>{intro}</PageHeader>
      <Toolbar>
        <FilterSelect
          label="Payment status"
          all="All statuses"
          value={values.status}
          options={["pending", "paid", "failed", "refunded"]}
          onChange={(status) => set({ status })}
        />
      </Toolbar>
      <QueryPage<Payment, Page<Payment> & { totals?: Totals }>
        path={`/payments/${scope}${qs({ ...values, page })}`}
        onPage={setPage}
        empty={<EmptyState title="No payments here">Payments show up as soon as someone checks out.</EmptyState>}
      >
        {(rows, data) => (
          <>
            {data.totals && summary && <div className="mb-5">{summary(data.totals)}</div>}
            <DataTable
              label={title}
              rows={rows}
              columns={[
                {
                  header: "Transaction",
                  plain: true,
                  cell: (row) => (
                    <span>
                      <span className="block font-mono text-sm break-all">{row.transactionId}</span>
                      <span className="line-clamp-1 text-sm text-muted">{row.title}</span>
                    </span>
                  ),
                },
                { header: "Order ID", cell: (row) => <span className="whitespace-nowrap">{row.orderNumber}</span> },
                ...(scope === "mine" ? [seller] : scope === "sales" ? [buyer] : [buyer, seller]),
                { header: "Date", cell: (row) => <span className="whitespace-nowrap">{formatDate(row.createdAt)}</span> },
                { header: "Method", cell: (row) => <span className="capitalize">{row.method}</span> },
                { header: "Amount", align: "right", cell: (row) => <span className="font-semibold tabular-nums">{taka(row.amount)}</span> },
                { header: "Status", cell: (row) => <StatusBadge status={row.status} /> },
              ]}
            />
          </>
        )}
      </QueryPage>
    </>
  );
}
