import { NextResponse } from "next/server";
import { getServerUser } from "@/lib/auth/get-server-user";
import { ensureProfile, updateProfileRolesPerms } from "@/lib/auth/profile";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function notFound() {
  return new NextResponse("Not Found", { status: 404 });
}

export async function GET() {
  if (process.env.NODE_ENV === "production") return notFound();

  const user = await getServerUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = await ensureProfile({
    uid: user.uid,
    email: user.email,
    displayName: user.displayName
  });

  return NextResponse.json({ ok: true, profile });
}

export async function PATCH(req: Request) {
  if (process.env.NODE_ENV === "production") return notFound();

  const user = await getServerUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as
    | { roles?: string[] | string; perms?: string[] | string }
    | null;

  const roles = body?.roles;
  const perms = body?.perms;

  const next = await updateProfileRolesPerms(user.uid, { roles, perms });
  return NextResponse.json({ ok: true, profile: next });
}