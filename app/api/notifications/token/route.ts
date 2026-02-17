import { NextResponse } from "next/server";
import { getServerUser } from "@/lib/auth/get-server-user";
import { adminDb } from "@/lib/firebase/admin";
import { tokenToId } from "@/lib/notifications/token-id";
import { subscribeTokensToTopic } from "@/lib/notifications/topics";
import { FieldValue } from "firebase-admin/firestore";

export const dynamic = "force-dynamic";

type Body = {
  token: string;
  deviceId?: string;
  platform?: "web" | "ios" | "android";
  userAgent?: string;
};

export async function POST(req: Request) {
  const user = await getServerUser();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const token = (body?.token ?? "").trim();
  if (!token) return NextResponse.json({ ok: false, error: "Missing token" }, { status: 400 });

  const tokenId = tokenToId(token);
  const deviceId = typeof body.deviceId === "string" ? body.deviceId : null;
  const platform = body.platform === "web" || body.platform === "ios" || body.platform === "android" ? body.platform : "web";
  const userAgent = typeof body.userAgent === "string" ? body.userAgent : null;

  const tokenRef = adminDb.collection("profiles").doc(user.uid).collection("fcmTokens").doc(tokenId);

  await tokenRef.set(
    {
      token,
      deviceId,
      platform,
      userAgent,
      status: "active",
      lastSeenAt: FieldValue.serverTimestamp(),
      createdAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  await adminDb.collection("profiles").doc(user.uid).set(
    {
      push: {
        permission: "granted",
        enabled: true,
        updatedAt: FieldValue.serverTimestamp(),
      },
    },
    { merge: true }
  );

  // Always keep tokens subscribed to "all" for enterprise broadcasts.
  try {
    await subscribeTokensToTopic([token], "all");
  } catch {
    // ignore
  }

  // Subscribe to opted-in topics
  try {
    const profileSnap = await adminDb.collection("profiles").doc(user.uid).get();
    const profile = (profileSnap.data() as any) ?? {};
    const topicsOptIn = (profile?.topicsOptIn ?? {}) as Record<string, { enabled?: boolean }>;
    const topics = Object.entries(topicsOptIn)
      .filter(([, v]) => !!v?.enabled)
      .map(([k]) => k);

    for (const topic of topics) {
      try {
        await subscribeTokensToTopic([token], topic);
      } catch {
        // ignore
      }
    }
  } catch {
    // ignore
  }

  return NextResponse.json({ ok: true, tokenId });
}