import { NextResponse } from "next/server";
import { getServerUser } from "@/lib/auth/get-server-user";
import { adminDb } from "@/lib/firebase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getServerUser();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });

  const profileSnap = await adminDb.collection("profiles").doc(user.uid).get();
  const profile = (profileSnap.data() as any) ?? {};

  const tokensSnap = await adminDb
    .collection("profiles")
    .doc(user.uid)
    .collection("fcmTokens")
    .where("status", "==", "active")
    .get();

  return NextResponse.json({
    ok: true,
    uid: user.uid,
    permission: profile?.push?.permission ?? "default",
    enabled: !!profile?.push?.enabled,
    activeTokens: tokensSnap.size,
    topicsOptIn: profile?.topicsOptIn ?? {},
  });
}