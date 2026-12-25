"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { ShoppingBag, Store } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Field, SubmitButton } from "@/components/ui/field";
import { ImageInput } from "@/components/ui/image-input";
import { PasswordInput } from "@/components/ui/password-input";
import { api, forgetToken, uploadImage } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { registration } from "@/lib/validation";
import { GoogleButton } from "./google-button";

const CHOICES = [
  { value: "buy", label: "I want to Buy", hint: "Active straight away", icon: ShoppingBag },
  { value: "sell", label: "I want to Sell", hint: "Needs admin approval", icon: Store },
] as const;

type Values = Extract<z.infer<typeof registration>, { accountType: "sell" }> | z.infer<typeof registration>;

export function RegisterForm({ sells, next }: { sells: boolean; next: string | null }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [photo, setPhoto] = useState<File | null>(null);
  const [failure, setFailure] = useState("");
  const { register, handleSubmit, control, formState, setError } = useForm<Values>({
    resolver: zodResolver(registration),
    defaultValues: { accountType: sells ? "sell" : "buy", name: "", email: "", password: "" },
  });
  const accountType = useWatch({ control, name: "accountType" });
  const errors = formState.errors as Partial<Record<string, { message?: string }>>;
  const photoError = formState.isSubmitted && !photo ? "Add a profile photo." : undefined;

  const submit = handleSubmit(async (values) => {
    if (!photo) return;
    setFailure("");
    const { error } = await authClient.signUp.email(values);
    if (error) {
      if (error.code?.startsWith("USER_ALREADY_EXISTS")) {
        setError("email", { message: "An account with this email already exists. Try logging in." });
      } else {
        setFailure(error.message ?? "Could not create your account. Please try again.");
      }
      return;
    }
    forgetToken();
    queryClient.clear();
    // The account exists now. If only the photo fails, say so and carry on.
    try {
      await api("/users/me", { method: "PATCH", body: { profileImage: await uploadImage(photo) } });
      await authClient.getSession({ query: { disableCookieCache: true } });
      authClient.$store.notify("$sessionSignal");
    } catch {
      toast.warning("Your photo could not be saved. You can add it from Profile Settings.");
    }
    toast.success(
      values.accountType === "sell" ? "Account created. An admin will review your seller application." : "Welcome to Bechedaw.com!",
    );
    router.replace(values.accountType === "sell" ? "/dashboard/seller" : (next ?? "/dashboard/user"));
    router.refresh();
  });

  return (
    <>
      <form onSubmit={submit} noValidate className="space-y-4">
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">What brings you here?</legend>
          <div className="grid grid-cols-2 gap-3">
            {CHOICES.map(({ value, label, hint, icon: Icon }) => (
              <label
                key={value}
                className="cursor-pointer rounded-box border-2 border-base-300 p-4 has-checked:border-primary has-checked:bg-primary/6 has-focus-visible:outline-2 has-focus-visible:outline-primary"
              >
                <input type="radio" value={value} className="sr-only" {...register("accountType")} />
                <Icon className="size-6 text-primary" aria-hidden />
                <span className="mt-2 block font-semibold">{label}</span>
                <span className="block text-sm text-muted">{hint}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {failure && (
          <p role="alert" className="rounded-field border border-error/30 bg-error/8 px-4 py-3 text-sm font-medium text-error">
            {failure}
          </p>
        )}
        <Field label="Full name" error={errors.name?.message}>
          <input autoComplete="name" className="input w-full" {...register("name")} />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <input type="email" autoComplete="email" className="input w-full" {...register("email")} />
        </Field>
        <Field label="Password" error={errors.password?.message} hint="At least 6 characters, with an uppercase and a lowercase letter.">
          <PasswordInput autoComplete="new-password" {...register("password")} />
        </Field>
        <Field label="Profile photo" error={photoError}>
          <ImageInput file={photo} onChange={setPhoto} round />
        </Field>
        {accountType === "sell" && (
          <>
            <Field label="Business or shop name" error={errors.businessName?.message}>
              <input className="input w-full" {...register("businessName")} />
            </Field>
            <Field label="What will you sell?" error={errors.businessDescription?.message}>
              <textarea rows={3} className="textarea w-full" {...register("businessDescription")} />
            </Field>
          </>
        )}
        <SubmitButton busy={formState.isSubmitting} className="w-full">
          Create account
        </SubmitButton>
      </form>
      <GoogleButton next={next ?? "/dashboard"} />
    </>
  );
}
