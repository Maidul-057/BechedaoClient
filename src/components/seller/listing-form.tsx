"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useCategories } from "@/components/listings/listing-browser";
import { Field, SubmitButton } from "@/components/ui/field";
import { Photo } from "@/components/ui/photo";
import { EmptyState, ErrorState, Loading, PageHeader } from "@/components/ui/states";
import { api, uploadImage } from "@/lib/api";
import { showApiErrors } from "@/lib/form-errors";
import { CONDITIONS } from "@/lib/format";
import type { Listing } from "@/lib/types";

const MAX_PHOTOS = 5;

// The API repeats every one of these checks.
const schema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters.").max(90, "Title can be at most 90 characters."),
  description: z.string().trim().min(30, "Describe the item in at least 30 characters.").max(3000),
  categoryId: z.string().min(1, "Choose a category."),
  condition: z.enum(["new", "like-new", "used", "refurbished"], "Choose a condition."),
  price: z
    .number("Enter a price.")
    .int("Use whole taka.")
    .min(100, "Price must be at least ৳100.")
    .max(999_999, "Price can be at most ৳999,999."),
  location: z.string().trim().min(3, "Enter an area and city.").max(80),
  images: z.array(z.string()).min(1, "Add at least one photo.").max(MAX_PHOTOS),
});
type Values = z.infer<typeof schema>;

export function EditListing({ id }: { id: string }) {
  const { data, error, refetch } = useQuery({
    queryKey: ["listings", "mine", id],
    queryFn: () => api<Listing>(`/listings/mine/${id}`),
    // Do not swap the form's data while someone is typing.
    refetchOnWindowFocus: false,
  });
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!data) return <Loading label="Loading listing" />;
  if (data.status === "sold") {
    return <EmptyState title="This item has been sold">Sold listings are kept as they were, so past orders stay accurate.</EmptyState>;
  }
  return <ListingForm listing={data} />;
}

export function ListingForm({ listing }: { listing?: Listing }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: categories } = useCategories();
  const { register, handleSubmit, control, formState, setError } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: listing?.title ?? "",
      description: listing?.description ?? "",
      categoryId: listing?.categoryId ?? "",
      condition: listing?.condition,
      price: listing?.price,
      location: listing?.location ?? "",
      images: listing?.images ?? [],
    },
  });
  const save = useMutation({
    mutationFn: (body: Values) =>
      api<{ status?: string }>(listing ? `/listings/mine/${listing._id}` : "/listings", { method: listing ? "PATCH" : "POST", body }),
    onSuccess: async ({ status }) => {
      toast.success(status === "approved" ? "Changes saved and live." : "Sent for review. We will notify you once it is approved.");
      await queryClient.invalidateQueries();
      router.push("/dashboard/seller/listings");
    },
    onError: (error) => showApiErrors(error, setError),
  });
  const { errors } = formState;

  return (
    <div className="max-w-4xl">
      <PageHeader title={listing ? "Edit listing" : "Create listing"}>
        {listing
          ? "Price and location changes go live at once. Other changes are reviewed again first."
          : "An admin reviews new listings before buyers can see them."}
      </PageHeader>
      <form onSubmit={handleSubmit((values) => save.mutate(values))} noValidate className="panel grid gap-5 p-6 md:grid-cols-2">
        <div className="md:col-span-2">
          <Controller
            control={control}
            name="images"
            render={({ field }) => <PhotoPicker images={field.value} onChange={field.onChange} error={errors.images?.message} />}
          />
        </div>
        <Field label="Title" error={errors.title?.message} className="md:col-span-2">
          <input className="input w-full" placeholder="iPhone 12 128GB, blue" maxLength={90} {...register("title")} />
        </Field>
        <Field
          label="Description"
          error={errors.description?.message}
          hint="Mention age, faults and what is included. Honest listings sell faster."
          className="md:col-span-2"
        >
          <textarea rows={6} className="textarea w-full" {...register("description")} />
        </Field>
        <Field label="Category" error={errors.categoryId?.message}>
          {/* The key re-applies the saved value once the options have loaded. */}
          <select key={categories ? "ready" : "loading"} className="select w-full" {...register("categoryId")}>
            <option value="">{categories ? "Choose a category" : "Loading categories"}</option>
            {categories?.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Condition" error={errors.condition?.message}>
          <select className="select w-full" {...register("condition")}>
            <option value="">Choose a condition</option>
            {CONDITIONS.map(({ value, label, hint }) => (
              <option key={value} value={value}>
                {label}: {hint.toLowerCase()}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Price (৳)" error={errors.price?.message}>
          <input type="number" min={100} max={999999} step={1} className="input w-full" {...register("price", { valueAsNumber: true })} />
        </Field>
        <Field label="Location" error={errors.location?.message}>
          <input className="input w-full" placeholder="Mirpur 10, Dhaka" maxLength={80} {...register("location")} />
        </Field>
        <SubmitButton busy={save.isPending} className="md:justify-self-start">
          {listing ? "Save changes" : "Submit for review"}
        </SubmitButton>
      </form>
    </div>
  );
}

function PhotoPicker({ images, onChange, error }: { images: string[]; onChange: (images: string[]) => void; error?: string }) {
  const upload = useMutation({
    mutationFn: (files: File[]) => Promise.all(files.map((file) => uploadImage(file))),
    onSuccess: (urls) => onChange([...images, ...urls].slice(0, MAX_PHOTOS)),
  });
  const room = MAX_PHOTOS - images.length;
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">Photos</legend>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {images.map((image, i) => (
          <div key={image} className="relative aspect-4/3 overflow-hidden rounded-field border border-base-300 bg-base-200">
            <Photo src={image} alt={`Photo ${i + 1}`} sizes="160px" />
            {i === 0 && <span className="absolute bottom-1 left-1 rounded bg-neutral px-1.5 py-0.5 text-xs text-neutral-content">Cover</span>}
            <button
              type="button"
              className="btn btn-circle btn-xs absolute top-1 right-1 bg-base-100"
              aria-label={`Remove photo ${i + 1}`}
              onClick={() => onChange(images.filter((item) => item !== image))}
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </div>
        ))}
        {room > 0 && (
          <label className="flex aspect-4/3 cursor-pointer flex-col items-center justify-center gap-1 rounded-field border-2 border-dashed border-base-300 text-sm font-medium text-muted has-focus-visible:border-primary hover:border-primary hover:text-primary">
            {upload.isPending ? (
              <>
                <span className="loading loading-spinner text-primary" /> Uploading
              </>
            ) : (
              <>
                <ImagePlus className="size-6" aria-hidden /> Add photos
              </>
            )}
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={upload.isPending}
              onChange={(event) => {
                const files = [...(event.target.files ?? [])];
                event.target.value = "";
                if (files.length > room) toast.info(`You can add up to ${MAX_PHOTOS} photos. Only the first ${room} were used.`);
                if (files.length) upload.mutate(files.slice(0, room));
              }}
            />
          </label>
        )}
      </div>
      <p className={`mt-1.5 text-sm ${error ? "font-medium text-error" : "text-muted"}`}>{error ?? "Up to five. The first photo is the cover."}</p>
    </fieldset>
  );
}
