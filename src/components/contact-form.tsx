"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Field, SubmitButton } from "@/components/ui/field";
import { publicApi } from "@/lib/api";
import { showApiErrors } from "@/lib/form-errors";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(60),
  email: z.email("Enter a valid email address."),
  subject: z.string().trim().min(4, "Enter a subject.").max(100),
  message: z.string().trim().min(15, "Write at least 15 characters.").max(1500),
});

export function ContactForm() {
  const { register, handleSubmit, formState, reset, setError } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  });
  const send = useMutation({
    mutationFn: (body: z.infer<typeof schema>) => publicApi("/contact", { method: "POST", body }),
    onSuccess: () => {
      toast.success("Message sent. We will reply by email.");
      reset();
    },
    onError: (error) => showApiErrors(error, setError),
  });
  const { errors } = formState;
  return (
    <form onSubmit={handleSubmit((values) => send.mutate(values))} noValidate className="panel grid gap-4 p-6 sm:grid-cols-2 sm:p-8">
      <Field label="Name" error={errors.name?.message}>
        <input autoComplete="name" className="input w-full" {...register("name")} />
      </Field>
      <Field label="Email" error={errors.email?.message}>
        <input type="email" autoComplete="email" className="input w-full" {...register("email")} />
      </Field>
      <Field label="Subject" error={errors.subject?.message} className="sm:col-span-2">
        <input className="input w-full" {...register("subject")} />
      </Field>
      <Field label="Message" error={errors.message?.message} className="sm:col-span-2">
        <textarea rows={6} className="textarea w-full" {...register("message")} />
      </Field>
      <SubmitButton busy={send.isPending} className="sm:justify-self-start">
        Send message
      </SubmitButton>
    </form>
  );
}
