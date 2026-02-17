"use client";

import { signOut } from "firebase/auth";
import { firebaseAuth } from "@/lib/firebase/client";

export type LogoutOptions = {
  redirectTo?: string;
};

export async function logout(options: LogoutOptions = {}) {
  const next = options.redirectTo ?? "/login";

  // 1) Sign out Firebase client auth (prevents rehydrating as "still logged in")
  try {
    await signOut(firebaseAuth);
  } catch {
    // ignore
  }

  // 2) Clear the server session cookie
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
      cache: "no-store",
    });
  } catch {
    // ignore
  }

  // 3) Hard refresh navigation so Server Components re-check auth (works on mobile + desktop)
  window.location.assign(next);
}