"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ChartPanel, MonthlyBars } from "@/components/charts/charts";
import { RecentOrders } from "@/components/orders/order-bits";
import { Stars } from "@/components/ui/stars";
import { ErrorState, Loading } from "@/components/ui/states";
import { api } from "@/lib/api";
import { compactTaka, formatDate, monthName, taka } from "@/lib/format";
import type { Order } from "@/lib/types";
import { Stat, StatGrid } from "./stat";

interface Overview {
  totalOrders: number;
  totalSpent: number;
  wishlistCount: number;
  recentOrders: Order[];
  recentReviews: { _id: string; rating: number; comment: string; title?: string; createdAt: string }[];
  monthlySpending: { month: string; spent: number }[];
}

export function UserOverview({ name }: { name: string }) {
  const { data, error, refetch } = useQuery({ queryKey: ["analytics", "user"], queryFn: () => api<Overview>("/analytics/user") });
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!data) return <Loading label="Loading your dashboard" />;
  return (
    <div className="space-y-6">
      <h1 className="text-3xl">Hello, {name.split(" ")[0]}</h1>
      <StatGrid>
        <Stat label="Total orders" value={data.totalOrders} />
        <Stat label="Total spent" value={taka(data.totalSpent)} />
        <Stat
          label="Wishlist"
          value={data.wishlistCount}
          note={
            <Link href="/dashboard/user/wishlist" className="link-quiet">
              View saved items
            </Link>
          }
        />
      </StatGrid>
      <div className="grid gap-6 xl:grid-cols-2">
        <ChartPanel title="Monthly spending" note="Paid orders, last six months">
          <MonthlyBars
            rows={data.monthlySpending.map((row) => ({ name: monthName(row.month), spent: row.spent }))}
            series={[{ key: "spent", label: "Spent" }]}
            format={taka}
            axisFormat={compactTaka}
          />
        </ChartPanel>
        <ChartPanel title="Recent reviews">
          {data.recentReviews.length === 0 ? (
            <p className="text-muted">You have not reviewed anything yet.</p>
          ) : (
            <ul className="divide-y divide-base-300">
              {data.recentReviews.map((review) => (
                <li key={review._id} className="py-3 first:pt-0">
                  <div className="flex items-center justify-between gap-3">
                    <p className="line-clamp-1 font-semibold">{review.title}</p>
                    <Stars rating={review.rating} size={14} />
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm">{review.comment}</p>
                  <p className="mt-1 text-xs text-muted">{formatDate(review.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </ChartPanel>
      </div>
      <ChartPanel title="Recent orders">
        <RecentOrders orders={data.recentOrders} hrefFor={(order) => `/dashboard/user/orders/${order._id}`} />
      </ChartPanel>
    </div>
  );
}
