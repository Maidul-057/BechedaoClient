"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useAccount } from "@/components/listings/wishlist-button";
import { ConditionBadge } from "@/components/ui/badges";
import { Field, SubmitButton } from "@/components/ui/field";
import { Photo } from "@/components/ui/photo";
import { EmptyState, ErrorState, Loading, PageHeader } from "@/components/ui/states";
import { api, publicApi } from "@/lib/api";
import { showApiErrors } from "@/lib/form-errors";
import { sellerName, taka } from "@/lib/format";
import type { Account, ListingDetails, Order } from "@/lib/types";
import { phone } from "@/lib/validation";

const schema = z.object({
  fullName: z.string().trim().min(3, "Enter the recipient's full name.").max(80),
  phone,
  address: z.string().trim().min(8, "Enter the full street address.").max(200),
  city: z.string().trim().min(2, "Enter a city.").max(50),
  note: z.string().trim().max(300).optional(),
});
type Shipping = z.infer<typeof schema>;

export function CheckoutView({ listingId }: { listingId: string }) {
  const listing = useQuery({
    queryKey: ["listing", listingId],
    queryFn: () => publicApi<ListingDetails>(`/listings/${listingId}`),
    staleTime: 0,
  });
  const account = useAccount();

  const error = listing.error ?? account.error;
  if (error) {
    return (
      <div className="shell py-10">
        <ErrorState error={error} onRetry={() => void Promise.all([listing.refetch(), account.refetch()])} />
      </div>
    );
  }
  if (!listing.data || !account.data) return <Loading label="Preparing checkout" />;

  const isOwn = listing.data.sellerId === account.data._id;
  if (listing.data.status === "sold" || isOwn) {
    return (
      <div className="shell py-10">
        <EmptyState
          title={isOwn ? "This is your own listing" : "This item has been sold"}
          action={
            <Link href="/listings" className="btn btn-primary">
              Browse Listings
            </Link>
          }
        >
          {isOwn ? "You cannot buy an item you are selling." : "Someone got there first. Have a look at similar items."}
        </EmptyState>
      </div>
    );
  }
  return <CheckoutForm listing={listing.data} account={account.data} />;
}

function CheckoutForm({ listing, account }: { listing: ListingDetails; account: Account }) {
  const { register, handleSubmit, formState, setError } = useForm<Shipping>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: account.name, phone: account.phone ?? "", address: account.address ?? "", city: "", note: "" },
  });
  const pay = useMutation({
    mutationFn: async (shippingAddress: Shipping) => {
      // No price is sent. The API reads it from the database.
      const order = await api<Order>("/orders", { method: "POST", body: { listingId: listing._id, shippingAddress } });
      return api<{ url: string }>("/payments/checkout", { method: "POST", body: { orderId: order._id } });
    },
    onSuccess: ({ url }) => window.location.assign(url),
    onError: (error) => showApiErrors(error, setError, "shippingAddress."),
  });
  const { errors } = formState;

  return (
    <div className="shell py-10">
      <PageHeader title="Checkout">Confirm where the seller should send your item.</PageHeader>
      <form onSubmit={handleSubmit((values) => pay.mutate(values))} noValidate className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="panel grid gap-4 p-6 sm:grid-cols-2">
          <h2 className="text-xl sm:col-span-2">Shipping details</h2>
          <Field label="Full name" error={errors.fullName?.message}>
            <input autoComplete="name" className="input w-full" {...register("fullName")} />
          </Field>
          <Field label="Mobile number" error={errors.phone?.message}>
            <input type="tel" autoComplete="tel" placeholder="01712345678" className="input w-full" {...register("phone")} />
          </Field>
          <Field label="Street address" error={errors.address?.message} className="sm:col-span-2">
            <input autoComplete="street-address" placeholder="House, road, area" className="input w-full" {...register("address")} />
          </Field>
          <Field label="City" error={errors.city?.message}>
            <input autoComplete="address-level2" className="input w-full" {...register("city")} />
          </Field>
          <Field label="Note for the seller (optional)" error={errors.note?.message}>
            <input className="input w-full" {...register("note")} />
          </Field>
        </section>

        <aside className="panel p-6 lg:sticky lg:top-22">
          <h2 className="text-xl">Your order</h2>
          <div className="mt-4 flex gap-4">
            <span className="relative aspect-4/3 w-28 shrink-0 overflow-hidden rounded-field bg-base-300">
              <Photo src={listing.images[0]} alt="" sizes="112px" />
            </span>
            <div>
              <p className="font-semibold">{listing.title}</p>
              <p className="mt-1 mb-2 text-sm text-muted">Sold by {sellerName(listing.seller)}</p>
              <ConditionBadge condition={listing.condition} />
            </div>
          </div>
          <p className="mt-5 flex items-center justify-between border-t border-base-300 pt-4">
            <span className="font-semibold">Total</span>
            <span className="font-display text-3xl font-bold">{taka(listing.price)}</span>
          </p>
          {/* Stays busy after success, while the browser is on its way to Stripe. */}
          <SubmitButton busy={pay.isPending || pay.isSuccess} className="btn-lg mt-5 w-full">
            {pay.isPending || pay.isSuccess ? "Opening secure payment" : "Continue to payment"}
          </SubmitButton>
          <p className="mt-3 flex items-center justify-center gap-2 text-sm text-muted">
            <Lock className="size-4" aria-hidden /> You will pay on Stripe&apos;s secure page.
          </p>
        </aside>
      </form>
    </div>
  );
}
