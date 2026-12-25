"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { StatusBadge } from "@/components/ui/badges";
import { Field, SubmitButton } from "@/components/ui/field";
import { ImageInput } from "@/components/ui/image-input";
import { ErrorState, Loading } from "@/components/ui/states";
import { api, uploadImage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Application } from "@/lib/types";
import { businessDescription, businessName } from "@/lib/validation";

const schema = z.object({ businessName, businessDescription });

const MESSAGES = {
  pending: "Our team is checking your details. You will get a notification as soon as there is a decision.",
  approved: "Your application was approved. You can start listing items.",
  rejected: "Your last application was not approved. Check your details and document, then apply again.",
};

/** Shows the current application, and the form when there is something for the applicant to do. */
export function SellerApplication() {
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ["application"],
    queryFn: () => api<Application | null>("/seller-applications/mine"),
  });
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (isPending) return <Loading label="Loading your application" />;

  const needsDocument = data?.status === "pending" && !data.nidOrDocument;
  return (
    <div className="space-y-6">
      {data && (
        <section className="panel p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl">{data.businessName}</h2>
            <StatusBadge status={data.status} />
          </div>
          <p className="mt-1 text-sm text-muted">Submitted {formatDate(data.createdAt)}</p>
          <p className="mt-3">{MESSAGES[data.status]}</p>
          {needsDocument && <p className="mt-2 font-semibold">Add your NID or business document below to finish your application.</p>}
        </section>
      )}
      {(!data || needsDocument || data.status === "rejected") && <Form application={data} />}
    </div>
  );
}

function Form({ application }: { application: Application | null }) {
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      businessName: application?.businessName ?? "",
      businessDescription: application?.businessDescription ?? "",
    },
  });
  const apply = useMutation({
    mutationFn: async (values: z.infer<typeof schema>) =>
      api("/seller-applications", { method: "POST", body: { ...values, nidOrDocument: await uploadImage(file!, "document") } }),
    onSuccess: () => {
      toast.success("Application submitted.");
      void queryClient.invalidateQueries({ queryKey: ["application"] });
    },
  });
  const { errors, isSubmitted } = formState;

  return (
    <form onSubmit={handleSubmit((values) => file && apply.mutate(values))} noValidate className="panel space-y-4 p-6">
      <h2 className="text-xl">Seller application</h2>
      <Field label="Business or shop name" error={errors.businessName?.message}>
        <input className="input w-full" {...register("businessName")} />
      </Field>
      <Field label="What will you sell?" error={errors.businessDescription?.message}>
        <textarea rows={4} className="textarea w-full" {...register("businessDescription")} />
      </Field>
      <Field
        label="NID or business document"
        error={isSubmitted && !file ? "Upload a photo of your NID or business document." : undefined}
        hint="A clear photo in JPG, PNG or WebP. Only our admins can see it."
      >
        <ImageInput file={file} onChange={setFile} />
      </Field>
      <SubmitButton busy={apply.isPending}>Submit application</SubmitButton>
    </form>
  );
}
