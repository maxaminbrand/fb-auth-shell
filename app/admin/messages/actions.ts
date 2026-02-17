"use server";

import { requireAdmin } from "@/lib/auth/require-admin";
import { adminDb } from "@/lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";
import { getUserActiveTokens } from "@/lib/notifications/get-user-tokens";
import { sendToUserTokens } from "@/lib/notifications/send-push";

function normalizeLong(s: unknown, max = 2000): string {
  const v = String(s ?? "").trim();
  return v.length > max ? v.slice(0, max) : v;
}

async function resolveUid(input: string): Promise<string | null> {
  const q = String(input ?? "").trim();
  if (!q) return null;
  if (q.includes("@")) {
    const snap = await adminDb.collection("profiles").where("email", "==", q).limit(1).get();
    const doc = snap.docs[0];
    return doc ? doc.id : null;
  }
  return q;
}

export async function sendSupportMessageAction(formData: FormData) {
  const admin = await requireAdmin();

  const target = String(formData.get("target") ?? "").trim();
  const body = normalizeLong(formData.get("body"), 2000);

  if (!target || !body) return;

  const uid = await resolveUid(target);
  if (!uid) return;

  const threadId = `support_${uid}`;
  const threadRef = adminDb.collection("messageThreads").doc(threadId);
  const msgRef = threadRef.collection("messages").doc();

  await adminDb.runTransaction(async (tx) => {
    const threadSnap = await tx.get(threadRef);
    if (!threadSnap.exists) {
      tx.set(threadRef, {
        kind: "support",
        userUid: uid,
        createdAt: FieldValue.serverTimestamp(),
        createdBy: admin.uid,
        participants: [uid],
        updatedAt: FieldValue.serverTimestamp(),
        lastMessageAt: FieldValue.serverTimestamp(),
        lastMessagePreview: body.slice(0, 140),
        lastSenderUid: admin.uid,
      });
    } else {
      tx.set(
        threadRef,
        {
          updatedAt: FieldValue.serverTimestamp(),
          lastMessageAt: FieldValue.serverTimestamp(),
          lastMessagePreview: body.slice(0, 140),
          lastSenderUid: admin.uid,
        },
        { merge: true }
      );
    }

    tx.set(msgRef, {
      senderUid: admin.uid,
      body,
      createdAt: FieldValue.serverTimestamp(),
    });

    // Personal in-app notification
    tx.set(adminDb.collection("profiles").doc(uid).collection("notifications").doc(), {
      title: "New message",
      body: body.slice(0, 140),
      deepLink: "/dashboard/messages",
      kind: "message",
      threadId,
      createdAt: FieldValue.serverTimestamp(),
      readAt: null,
    });
  });

  // Push
  const tokens = await getUserActiveTokens(uid);
  await sendToUserTokens(uid, tokens, {
    title: "New message",
    body: body.slice(0, 140),
    clickUrl: "/dashboard/messages",
    data: { threadId },
  });
}