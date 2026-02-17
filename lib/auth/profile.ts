import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase/admin";
import { derivePermsFromRoles } from "@/lib/auth/permissions";

export type ProfileDoc = {
  uid: string;
  email: string | null;
  displayName: string | null;
  roles: { current: string[] };
  perms: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
};

function normalizeStringArray(input: unknown, fallback: string[] = []): string[] {
  if (Array.isArray(input)) return input.map((x) => String(x).trim()).filter(Boolean);
  if (typeof input === "string") return input.split(",").map((s) => s.trim()).filter(Boolean);
  return fallback;
}

export async function ensureProfile({
  uid,
  email,
  displayName
}: {
  uid: string;
  email: string | null;
  displayName: string | null;
}): Promise<ProfileDoc> {
  const ref = adminDb.collection("profiles").doc(uid);
  const snap = await ref.get();

  if (!snap.exists) {
    const roles = { current: ["owner"] };
    const perms = derivePermsFromRoles(roles.current);

    const doc: ProfileDoc = {
      uid,
      email,
      displayName,
      roles,
      perms,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    };

    await ref.set(doc, { merge: true });
    return doc;
  }

  const data = snap.data() ?? {};
  const rolesCurrent = normalizeStringArray((data as any)?.roles?.current, ["owner"]);
  const perms = normalizeStringArray((data as any)?.perms, derivePermsFromRoles(rolesCurrent));

  const patched: Partial<ProfileDoc> = {
    uid,
    email: (data as any)?.email ?? email ?? null,
    displayName: (data as any)?.displayName ?? displayName ?? null,
    roles: { current: rolesCurrent },
    perms
  };

  await ref.set(
    {
      ...patched,
      updatedAt: FieldValue.serverTimestamp()
    },
    { merge: true }
  );

  return {
    uid,
    email: patched.email ?? null,
    displayName: patched.displayName ?? null,
    roles: { current: rolesCurrent },
    perms
  };
}

export async function updateProfileRolesPerms(
  uid: string,
  {
    roles,
    perms
  }: {
    roles?: string[] | string;
    perms?: string[] | string;
  }
): Promise<ProfileDoc> {
  const ref = adminDb.collection("profiles").doc(uid);
  const snap = await ref.get();
  const data = snap.data() ?? {};

  const currentRoles = normalizeStringArray((data as any)?.roles?.current, ["owner"]);
  const nextRoles = roles === undefined ? currentRoles : normalizeStringArray(roles, ["owner"]);

  const nextPerms =
    perms === undefined
      ? derivePermsFromRoles(nextRoles)
      : normalizeStringArray(perms, derivePermsFromRoles(nextRoles));

  const email = (data as any)?.email ?? null;
  const displayName = (data as any)?.displayName ?? null;

  await ref.set(
    {
      uid,
      roles: { current: nextRoles },
      perms: nextPerms,
      updatedAt: FieldValue.serverTimestamp()
    },
    { merge: true }
  );

  return { uid, email, displayName, roles: { current: nextRoles }, perms: nextPerms };
}