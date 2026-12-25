import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "./auth";
import type { Role } from "./types";

export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));

/**
 * Checked on the server before a private page renders, so a refresh never flashes the login page.
 * This guards what is shown. The data itself is guarded by the API.
 */
export async function requireRole(...roles: Role[]) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!roles.includes(session.user.role as Role)) redirect("/unauthorized");
  return session.user;
}
