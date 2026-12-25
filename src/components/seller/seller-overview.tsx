"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { ChartPanel, MonthlyBars, RankedBars } from "@/components/charts/charts";
import { Stat, StatGrid } from "@/components/dashboard/stat";
import { useAccount } from "@/components/listings/wishlist-button";
import { RecentOrders } from "@/components/orders/order-bits";
import { ErrorState, Loading } from "@/components/ui/states";
import { api } from "@/lib/api";
import { compactTaka, monthName, taka } from "@/lib/format";
import type { Order } from "@/lib/types";

export interface ListingCounts {
  total: number;
  active: number;
  pending: number;
  sold: number;
  rejected: number;
}

interface Overview {
  listings: ListingCounts;
  totalOrders: number;
  totalRevenue: number;
  pendingShipments: number;
  recentOrders: Order[];
  monthlySales: { month: string; orders: number; revenue: number }[];
}

export function SellerOverview() {
  const { data, error, refetch } = useQuery({ queryKey: ["analytics", "seller"], queryFn: () => api<Overview>("/analytics/seller") });
  const { data: account } = useAccount();
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!data) return <Loading label="Loading your dashboard" />;
  const { listings } = data;
  const months = data.monthlySales.map((row) => ({ name: monthName(row.month), revenue: row.revenue, orders: row.orders }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">{account?.businessName || "Your shop"}</h1>
        <Link href="/dashboard/seller/listings/create" className="btn btn-primary">
          <Plus className="size-4" aria-hidden /> Create listing
        </Link>
      </div>
      {account?.isSuspended && (
        <p role="alert" className="flex items-center gap-3 rounded-box border border-error/30 bg-error/8 p-4 font-medium text-error">
          <TriangleAlert className="size-5 shrink-0" aria-hidden /> Your seller account is suspended. Your listings are hidden, but you can
          still complete existing sales.
        </p>
      )}
      <StatGrid>
        <Stat label="Total listings" value={listings.total} note={`${listings.active} active, ${listings.pending} pending, ${listings.sold} sold`} />
        <Stat label="Orders received" value={data.totalOrders} />
        <Stat label="Sales revenue" value={taka(data.totalRevenue)} />
        <Stat
          label="Pending shipments"
          value={data.pendingShipments}
          note={
            <Link href="/dashboard/seller/sales?status=confirmed" className="link-quiet">
              Ship orders
            </Link>
          }
        />
      </StatGrid>
      <div className="grid gap-6 xl:grid-cols-2">
        <ChartPanel title="Monthly revenue" note="Paid orders, last six months">
          <MonthlyBars rows={months} series={[{ key: "revenue", label: "Revenue" }]} format={taka} axisFormat={compactTaka} />
        </ChartPanel>
        <ChartPanel title="Monthly orders" note="Last six months">
          <MonthlyBars rows={months} series={[{ key: "orders", label: "Orders" }]} />
        </ChartPanel>
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_1.6fr]">
        <ChartPanel title="Listings by status">
          <StatusBars counts={listings} />
        </ChartPanel>
        <ChartPanel title="Recent orders">
          <RecentOrders orders={data.recentOrders} hrefFor={(order) => `/dashboard/seller/sales?search=${order.orderNumber}`} />
        </ChartPanel>
      </div>
    </div>
  );
}

export function StatusBars({ counts }: { counts: ListingCounts }) {
  return (
    <RankedBars
      rows={[
        { name: "Active", listings: counts.active },
        { name: "Pending", listings: counts.pending },
        { name: "Sold", listings: counts.sold },
        { name: "Rejected", listings: counts.rejected },
      ]}
      series={[{ key: "listings", label: "Listings" }]}
    />
  );
}
