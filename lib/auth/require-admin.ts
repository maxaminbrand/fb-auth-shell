import "server-only";

import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth/require-auth";
import type { ServerUser } from "@/lib/auth/get-server-user";

export async function requireAdmin(): Promise<ServerUser> {
  const user = await requireAuth();
  if (!user.perms.includes("admin:access")) redirect("/dashboard");
  return user;
}