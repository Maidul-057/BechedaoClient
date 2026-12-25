"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useAccount } from "@/components/listings/wishlist-button";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/badges";
import { Field, SubmitButton } from "@/components/ui/field";
import { ImageInput } from "@/components/ui/image-input";
import { ErrorState, Loading, PageHeader } from "@/components/ui/states";
import { api, uploadImage } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { showApiErrors } from "@/lib/form-errors";
import { formatDate } from "@/lib/format";
import type { Account } from "@/lib/types";
import { businessDescription, businessName, phone } from "@/lib/validation";

const personal = {
  name: z.string().trim().min(2, "Enter your name.").max(60),
  phone: z.union([z.literal(""), phone]),
  address: z.string().trim().max(200),
};
const schema = z.discriminatedUnion("isSeller", [
  z.object({ isSeller: z.literal(false), ...personal }),
  z.object({ isSeller: z.literal(true), ...personal, businessName, businessDescription }),
]);
type Values = Extract<z.infer<typeof schema>, { isSeller: true }> | z.infer<typeof schema>;

export function ProfilePage() {
  const { data, error, refetch } = useAccount();
  return (
    <>
      <PageHeader title="Profile">Keep your details up to date so orders reach you.</PageHeader>
      {error ? <ErrorState error={error} onRetry={refetch} /> : data ? <ProfileForm account={data} /> : <Loading label="Loading profile" />}
    </>
  );
}

function ProfileForm({ account }: { account: Account }) {
  const queryClient = useQueryClient();
  const [photo, setPhoto] = useState<File | null>(null);
  const isSeller = account.role === "seller";
  const { register, handleSubmit, formState, setError } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      isSeller,
      name: account.name,
      phone: account.phone ?? "",
      address: account.address ?? "",
      ...(isSeller && { businessName: account.businessName ?? "", businessDescription: account.businessDescription ?? "" }),
    } as Values,
  });
  const save = useMutation({
    mutationFn: async ({ isSeller: _, ...values }: Values) =>
      api<Account>("/users/me", {
        method: "PATCH",
        body: { ...values, ...(photo && { profileImage: await uploadImage(photo) }) },
      }),
    onSuccess: (updated) => {
      toast.success("Profile saved.");
      setPhoto(null);
      queryClient.setQueryData(["me"], updated);
      authClient.$store.notify("$sessionSignal");
    },
    onError: (error) => showApiErrors(error, setError),
  });
  const errors = formState.errors as Partial<Record<string, { message?: string }>>;

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1fr_2fr]">
      <section className="panel p-6">
        <Avatar name={account.name} src={account.profileImage} size={88} />
        <h2 className="mt-4 text-2xl">{account.name}</h2>
        <p className="break-all text-muted">{account.email}</p>
        <dl className="mt-5 space-y-3 border-t border-base-300 pt-5 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Account type</dt>
            <dd className="font-semibold capitalize">{account.role === "user" ? "Buyer" : account.role}</dd>
          </div>
          {isSeller && account.sellerStatus && (
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Seller status</dt>
              <dd>
                <StatusBadge status={account.isSuspended ? "suspended" : account.sellerStatus} />
              </dd>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Member since</dt>
            <dd className="font-semibold">{formatDate(account.createdAt)}</dd>
          </div>
        </dl>
      </section>
      <form onSubmit={handleSubmit((values) => save.mutate(values))} noValidate className="panel grid gap-4 p-6 md:grid-cols-2">
        <Field label="Profile photo" className="md:col-span-2">
          <ImageInput
            key={account.profileImage ?? "none"}
            file={photo}
            onChange={setPhoto}
            round
            current={<Avatar name={account.name} src={account.profileImage} size={72} />}
          />
        </Field>
        <Field label="Full name" error={errors.name?.message}>
          <input autoComplete="name" className="input w-full" {...register("name")} />
        </Field>
        <Field label="Phone number" error={errors.phone?.message}>
          <input type="tel" autoComplete="tel" placeholder="01712345678" className="input w-full" {...register("phone")} />
        </Field>
        <Field label="Address" error={errors.address?.message} className="md:col-span-2">
          <input autoComplete="street-address" className="input w-full" {...register("address")} />
        </Field>
        {isSeller && (
          <>
            <Field label="Business name" error={errors.businessName?.message} className="md:col-span-2">
              <input className="input w-full" {...register("businessName")} />
            </Field>
            <Field label="Business description" error={errors.businessDescription?.message} className="md:col-span-2">
              <textarea rows={4} className="textarea w-full" {...register("businessDescription")} />
            </Field>
          </>
        )}
        <SubmitButton busy={save.isPending} className="md:justify-self-start">
          Save changes
        </SubmitButton>
      </form>
    </div>
  );
}
