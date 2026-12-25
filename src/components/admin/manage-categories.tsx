"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { DataTable } from "@/components/dashboard/data-table";
import { ItemCell } from "@/components/orders/order-bits";
import { StatusBadge } from "@/components/ui/badges";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { Field, SubmitButton } from "@/components/ui/field";
import { ImageInput } from "@/components/ui/image-input";
import { Photo } from "@/components/ui/photo";
import { EmptyState, ErrorState, PageHeader, RowsSkeleton } from "@/components/ui/states";
import { api, uploadImage } from "@/lib/api";
import { showApiErrors } from "@/lib/form-errors";
import type { Category } from "@/lib/types";
import { useAction } from "@/lib/use-action";

export function ManageCategories() {
  const { data, error, refetch } = useQuery({ queryKey: ["categories", "manage"], queryFn: () => api<Category[]>("/categories/manage") });
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const remove = useAction(() => setDeleting(null));
  const add = (
    <button type="button" className="btn btn-primary" onClick={() => setEditing("new")}>
      <Plus className="size-4" aria-hidden /> Add category
    </button>
  );
  return (
    <>
      <PageHeader title="Manage Categories" action={add}>
        Categories with listings cannot be deleted. Deactivate them to hide them from buyers.
      </PageHeader>
      {error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !data ? (
        <RowsSkeleton />
      ) : data.length === 0 ? (
        <EmptyState title="No categories yet" action={add} />
      ) : (
        <DataTable
          label="Categories"
          rows={data}
          columns={[
            { header: "Category", plain: true, cell: (row) => <ItemCell image={row.image} title={row.name} note={row.description} /> },
            { header: "Listings", align: "right", cell: (row) => row.listingCount },
            { header: "Status", cell: (row) => <StatusBadge status={row.isActive ? "active" : "cancelled"} label={row.isActive ? "Active" : "Inactive"} /> },
            {
              header: "Actions",
              plain: true,
              align: "right",
              cell: (row) => (
                <span className="flex gap-2 xl:justify-end">
                  <button type="button" className="btn btn-sm btn-outline btn-primary" onClick={() => setEditing(row)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline btn-error"
                    disabled={Boolean(row.listingCount)}
                    title={row.listingCount ? "This category has listings" : undefined}
                    onClick={() => setDeleting(row)}
                  >
                    Delete
                  </button>
                </span>
              ),
            },
          ]}
        />
      )}
      {editing && <CategoryDialog category={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDialog
          title="Delete this category?"
          confirmLabel="Delete category"
          danger
          busy={remove.isPending}
          onClose={() => setDeleting(null)}
          onConfirm={() => remove.mutate({ path: `/categories/${deleting._id}`, method: "DELETE" })}
        >
          “{deleting.name}” will be removed for good.
        </ConfirmDialog>
      )}
    </>
  );
}

const schema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(40),
  description: z.string().trim().min(10, "Description must be at least 10 characters.").max(200),
  isActive: z.boolean(),
});

function CategoryDialog({ category, onClose }: { category: Category | null; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const { register, handleSubmit, formState, setError } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: category?.name ?? "", description: category?.description ?? "", isActive: category?.isActive ?? true },
  });
  const save = useMutation({
    mutationFn: async (values: z.infer<typeof schema>) =>
      api(category ? `/categories/${category._id}` : "/categories", {
        method: category ? "PATCH" : "POST",
        body: { ...values, image: file ? await uploadImage(file) : category?.image },
      }),
    onSuccess: () => {
      toast.success(category ? "Category updated." : "Category added.");
      void queryClient.invalidateQueries({ queryKey: ["categories"] });
      onClose();
    },
    onError: (error) => showApiErrors(error, setError),
  });
  const { errors, isSubmitted } = formState;
  const hasImage = Boolean(file || category);
  return (
    <Dialog title={category ? "Edit category" : "Add category"} onClose={onClose}>
      <form onSubmit={handleSubmit((values) => hasImage && save.mutate(values))} noValidate className="space-y-4">
        <Field label="Image" error={isSubmitted && !hasImage ? "Add an image." : undefined}>
          <ImageInput
            file={file}
            onChange={setFile}
            current={
              category && (
                <span className="relative size-full">
                  <Photo src={category.image} alt="" sizes="72px" />
                </span>
              )
            }
          />
        </Field>
        <Field label="Name" error={errors.name?.message}>
          <input className="input w-full" {...register("name")} />
        </Field>
        <Field label="Description" error={errors.description?.message}>
          <textarea rows={3} className="textarea w-full" {...register("description")} />
        </Field>
        <label className="flex cursor-pointer items-center gap-3">
          <input type="checkbox" className="toggle toggle-primary" {...register("isActive")} /> Visible to buyers
        </label>
        <div className="flex justify-end">
          <SubmitButton busy={save.isPending}>{category ? "Save changes" : "Add category"}</SubmitButton>
        </div>
      </form>
    </Dialog>
  );
}
