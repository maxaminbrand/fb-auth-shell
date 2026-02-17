import "server-only";

import { cookies } from "next/headers";
import { adminAuth } from "@/lib/firebase/admin";
import { ensureProfile } from "@/lib/auth/profile";

export type ServerUser = {
  uid: string;
  email: string | null;
  displayName: string | null;
  roles: string[];
  perms: string[];
};

export async function getServerUser(): Promise<ServerUser | null> {
  const store = await cookies();
  const session = store.get("session")?.value;
  if (!session) return null;

  try {
    const decoded = await adminAuth.verifySessionCookie(session, true);
    const uid = decoded.uid;
    const email = (decoded.email as string | undefined) ?? null;
    const displayName = (decoded.name as string | undefined) ?? null;

    const profile = await ensureProfile({ uid, email, displayName });

    return {
      uid,
      email: profile.email ?? email,
      displayName: profile.displayName ?? displayName,
      roles: profile.roles?.current ?? [],
      perms: profile.perms ?? []
    };
  } catch {
    return null;
  }
}