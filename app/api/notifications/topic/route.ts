import { NextResponse } from "next/server";
import { getServerUser } from "@/lib/auth/get-server-user";
import { adminDb } from "@/lib/firebase/admin";
import { getUserActiveTokens } from "@/lib/notifications/get-user-tokens";
import { subscribeTokensToTopic, unsubscribeTokensFromTopic } from "@/lib/notifications/topics";
import { FieldValue } from "firebase-admin/firestore";

export const dynamic = "force-dynamic";

type Body = {
  topicKey: string;
  enabled: boolean;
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

  const topicKey = (body?.topicKey ?? "").trim();
  const enabled = !!body?.enabled;

  if (!topicKey) return NextResponse.json({ ok: false, error: "Missing topicKey" }, { status: 400 });
  if (topicKey === "all") return NextResponse.json({ ok: false, error: "Topic 'all' is managed by the system." }, { status: 400 });

  const topicSnap = await adminDb.collection("notificationTopics").doc(topicKey).get();
  if (!topicSnap.exists) return NextResponse.json({ ok: false, error: "Topic not found" }, { status: 404 });

  const topic = (topicSnap.data() as any) ?? {};
  if (topic?.status && topic.status !== "active") return NextResponse.json({ ok: false, error: "Topic inactive" }, { status: 400 });

  await adminDb.collection("profiles").doc(user.uid).set(
    {
      topicsOptIn: {
        [topicKey]: {
          enabled,
          updatedAt: FieldValue.serverTimestamp(),
        },
      },
    },
    { merge: true }
  );

  const tokens = await getUserActiveTokens(user.uid);
  const rawTokens = tokens.map((t) => t.token);

  try {
    if (enabled) await subscribeTokensToTopic(rawTokens, topicKey);
    else await unsubscribeTokensFromTopic(rawTokens, topicKey);
  } catch {
    // ignore
  }

  return NextResponse.json({ ok: true, enabled });
}