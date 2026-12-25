"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Field, SubmitButton } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { authClient } from "@/lib/auth-client";
import { enter } from "@/lib/enter";
import { dashboardHome } from "@/lib/format";
import { GoogleButton } from "./google-button";

const schema = z.object({ email: z.email("Enter a valid email address."), password: z.string().min(1, "Enter your password.") });

export function LoginForm({ next }: { next: string | null }) {
  const [failure, setFailure] = useState("");
  const { register, handleSubmit, formState } = useForm({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" } });

  const submit = handleSubmit(async (values) => {
    setFailure("");
    const { data, error } = await authClient.signIn.email(values);
    if (error) {
      setFailure(
        error.status === 401
          ? "That email and password do not match. Check both and try again."
          : (error.message ?? "Could not log you in. Please try again."),
      );
      return;
    }
    const { role } = data.user as { role?: string };
    await enter(next ?? dashboardHome(role), `Welcome back, ${data.user.name.split(" ")[0]}.`);
  });

  return (
    <>
      <form onSubmit={submit} noValidate className="space-y-4">
        {failure && (
          <p role="alert" className="rounded-field border border-error/30 bg-error/8 px-4 py-3 text-sm font-medium text-error">
            {failure}
          </p>
        )}
        <Field label="Email" error={formState.errors.email?.message}>
          <input type="email" autoComplete="email" className="input w-full" {...register("email")} />
        </Field>
        <Field label="Password" error={formState.errors.password?.message}>
          <PasswordInput autoComplete="current-password" {...register("password")} />
        </Field>
        <SubmitButton busy={formState.isSubmitting} className="w-full">
          Login
        </SubmitButton>
      </form>
      <GoogleButton next={next ?? "/dashboard"} />
    </>
  );
}
