import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { dashboardHome, safeNext } from "@/lib/format";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Register" };

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const { next: raw, role } = await searchParams;
  const session = await getSession();
  if (session) redirect(dashboardHome(session.user.role));
  return (
    <AuthShell
      title="Create your account"
      intro="Join as a buyer or apply to sell."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="link-quiet">
            Login
          </Link>
        </>
      }
    >
      <RegisterForm sells={role === "sell"} next={safeNext(typeof raw === "string" ? raw : null)} />
    </AuthShell>
  );
}
