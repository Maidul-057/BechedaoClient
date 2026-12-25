"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ChartPanel, MonthlyBars, MonthlyLines, RankedBars } from "@/components/charts/charts";
import { DataTable } from "@/components/dashboard/data-table";
import { Stat, StatGrid } from "@/components/dashboard/stat";
import { StatusBars, type ListingCounts } from "@/components/seller/seller-overview";
import { ErrorState, Loading } from "@/components/ui/states";
import { api } from "@/lib/api";
import { compactTaka, monthName, taka } from "@/lib/format";

interface Overview {
  totalUsers: number;
  sellers: { pending: number; approved: number };
  listings: ListingCounts;
  totalOrders: number;
  totalRevenue: number;
  refundRequests: number;
  trends: { month: string; listings: number; orders: number; revenue: number }[];
  popularCategories: { _id: string; name: string; listings: number }[];
  topSellers: { _id: string; name: string; listings: number; orders: number; revenue: number }[];
  applications: { pending?: number; approved?: number; rejected?: number };
  applicationTrend: { month: string; approved: number; rejected: number }[];
}

export function AdminOverview() {
  const { data, error, refetch } = useQuery({ queryKey: ["analytics", "admin"], queryFn: () => api<Overview>("/analytics/admin") });
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!data) return <Loading label="Loading platform statistics" />;
  const { listings, sellers } = data;
  const named = <T extends { month: string }>({ month, ...row }: T) => ({ name: monthName(month), ...row });

  const todo = [
    { count: data.applications.pending ?? 0, label: "seller applications", href: "/dashboard/admin/sellers" },
    { count: listings.pending, label: "listings to review", href: "/dashboard/admin/listings?status=pending" },
    { count: data.refundRequests, label: "refund requests", href: "/dashboard/admin/orders?refund=requested" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl">Platform overview</h1>
      <ul className="grid gap-3 sm:grid-cols-3" aria-label="Waiting for you">
        {todo.map(({ count, label, href }) => (
          <li key={href}>
            <Link
              href={href}
              className={`flex items-baseline gap-2.5 rounded-box border px-5 py-4 transition-colors hover:border-primary ${count ? "border-secondary bg-secondary/20" : "border-base-300 bg-base-100"}`}
            >
              <span className="font-display text-3xl leading-none font-bold">{count}</span> {label}
            </Link>
          </li>
        ))}
      </ul>
      <StatGrid>
        <Stat label="Total users" value={data.totalUsers} note="Buyer accounts" />
        <Stat label="Total sellers" value={sellers.pending + sellers.approved} note={`${sellers.approved} approved, ${sellers.pending} pending`} />
        <Stat label="Total listings" value={listings.total} note={`${listings.active} active, ${listings.pending} pending, ${listings.sold} sold`} />
        <Stat label="Total orders" value={data.totalOrders} />
        <Stat label="Total revenue" value={taka(data.totalRevenue)} note="Paid orders" />
      </StatGrid>
      <div className="grid gap-6 xl:grid-cols-2">
        <ChartPanel title="Monthly revenue" note="Paid orders, last six months">
          <MonthlyBars rows={data.trends.map(named)} series={[{ key: "revenue", label: "Revenue" }]} format={taka} axisFormat={compactTaka} />
        </ChartPanel>
        <ChartPanel title="New listings and orders" note="Last six months">
          <MonthlyLines
            rows={data.trends.map(named)}
            series={[
              { key: "listings", label: "Listings" },
              { key: "orders", label: "Orders" },
            ]}
          />
        </ChartPanel>
        <ChartPanel title="Popular categories" note="By number of listings">
          <RankedBars rows={data.popularCategories.map(({ name, listings: total }) => ({ name, listings: total }))} series={[{ key: "listings", label: "Listings" }]} />
        </ChartPanel>
        <ChartPanel title="Listings by status">
          <StatusBars counts={listings} />
        </ChartPanel>
      </div>
      <ChartPanel title="Seller application decisions" note="Last six months">
        <MonthlyBars
          rows={data.applicationTrend.map(named)}
          series={[
            { key: "approved", label: "Approved" },
            { key: "rejected", label: "Rejected" },
          ]}
        />
      </ChartPanel>
      <section>
        <h2 className="mb-3 text-xl">Top sellers</h2>
        <DataTable
          label="Top sellers"
          rows={data.topSellers}
          columns={[
            { header: "Seller", plain: true, cell: (row) => <span className="font-semibold">{row.name}</span> },
            { header: "Listings", align: "right", cell: (row) => row.listings },
            { header: "Orders", align: "right", cell: (row) => row.orders },
            { header: "Revenue", align: "right", cell: (row) => <span className="font-semibold tabular-nums">{taka(row.revenue)}</span> },
          ]}
        />
      </section>
    </div>
  );
}
