import "server-only";

import { adminDb, adminMessaging } from "@/lib/firebase/admin";
import type { UserFcmToken } from "@/lib/notifications/get-user-tokens";
import { FieldValue } from "firebase-admin/firestore";

export type PushPayload = {
  title: string;
  body: string;
  clickUrl?: string;
  data?: Record<string, string>;
};

function buildMessage(payload: PushPayload) {
  const data: Record<string, string> = {
    ...(payload.data ?? {}),
  };

  if (payload.clickUrl) data.clickUrl = payload.clickUrl;

  return {
    notification: {
      title: payload.title,
      body: payload.body,
    },
    data,
    webpush: payload.clickUrl
      ? {
          fcmOptions: {
            link: payload.clickUrl,
          },
        }
      : undefined,
  } as const;
}

export async function sendToTopic(topic: string, payload: PushPayload) {
  const message = buildMessage(payload);
  return adminMessaging.send({ topic, ...message } as any);
}

export async function sendToUserTokens(uid: string, tokens: UserFcmToken[], payload: PushPayload) {
  if (!tokens.length) return { targeted: 0, sent: 0, failed: 0 };

  const message = buildMessage(payload);

  const res = await adminMessaging.sendEachForMulticast({
    tokens: tokens.map((t) => t.token),
    ...message,
  } as any);

  let sent = 0;
  let failed = 0;

  const invalidIds: string[] = [];

  res.responses.forEach((r, idx) => {
    if (r.success) {
      sent += 1;
      return;
    }
    failed += 1;

    const code = (r.error as any)?.code as string | undefined;
    if (code === "messaging/registration-token-not-registered" || code === "messaging/invalid-registration-token") {
      invalidIds.push(tokens[idx]!.id);
    }
  });

  if (invalidIds.length) {
    const batch = adminDb.batch();
    for (const id of invalidIds) {
      const ref = adminDb.collection("profiles").doc(uid).collection("fcmTokens").doc(id);
      batch.set(
        ref,
        {
          status: "invalid",
          revokedAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
    }
    await batch.commit();
  }

  return { targeted: tokens.length, sent, failed };
}