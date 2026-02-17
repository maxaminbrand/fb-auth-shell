import "server-only";

import { redirect } from "next/navigation";
import { getServerUser, type ServerUser } from "@/lib/auth/get-server-user";

export async function requireAuth(): Promise<ServerUser> {
  const user = await getServerUser();
  if (!user) redirect("/login");
  return user;
}