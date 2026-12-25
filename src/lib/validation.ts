import { z } from "zod";

export const passwordRule = z
  .string()
  .min(6, "Use at least 6 characters.")
  .regex(/[A-Z]/, "Add at least one uppercase letter.")
  .regex(/[a-z]/, "Add at least one lowercase letter.");

export const businessName = z.string().trim().min(3, "Business name must be at least 3 characters.").max(60);
export const businessDescription = z.string().trim().min(20, "Tell us more, at least 20 characters.").max(600);

export const phone = z
  .string()
  .trim()
  .refine(
    (value) => /^(\+?88)?01[3-9]\d{8}$/.test(value.replace(/[\s-]/g, "")),
    "Enter a valid Bangladeshi mobile number, like 01712345678.",
  );

const account = {
  name: z.string().trim().min(2, "Enter your name.").max(60),
  email: z.email("Enter a valid email address."),
  password: passwordRule,
};

/** Shared by the register form and the Better Auth hook, so both apply the same rules. */
export const registration = z.discriminatedUnion("accountType", [
  z.object({ ...account, accountType: z.literal("buy") }),
  z.object({ ...account, accountType: z.literal("sell"), businessName, businessDescription }),
]);
