"use server";

import { requireAuth } from "@/lib/auth/require-auth";
import { adminDb } from "@/lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";

function normalizeLong(s: unknown, max = 2000): string {
  const v = String(s ?? "").trim();
  return v.length > max ? v.slice(0, max) : v;
}

export async function sendReplyAction(formData: FormData) {
  const user = await requireAuth();

  const body = normalizeLong(formData.get("body"), 2000);
  if (!body) return;

  const threadId = `support_${user.uid}`;
  const threadRef = adminDb.collection("messageThreads").doc(threadId);
  const msgRef = threadRef.collection("messages").doc();

  await adminDb.runTransaction(async (tx) => {
    const threadSnap = await tx.get(threadRef);
    if (!threadSnap.exists) {
      tx.set(threadRef, {
        kind: "support",
        userUid: user.uid,
        createdAt: FieldValue.serverTimestamp(),
        createdBy: user.uid,
        participants: [user.uid],
        updatedAt: FieldValue.serverTimestamp(),
        lastMessageAt: FieldValue.serverTimestamp(),
        lastMessagePreview: body.slice(0, 140),
        lastSenderUid: user.uid,
      });
    } else {
      tx.set(
        threadRef,
        {
          updatedAt: FieldValue.serverTimestamp(),
          lastMessageAt: FieldValue.serverTimestamp(),
          lastMessagePreview: body.slice(0, 140),
          lastSenderUid: user.uid,
        },
        { merge: true }
      );
    }

    tx.set(msgRef, {
      senderUid: user.uid,
      body,
      createdAt: FieldValue.serverTimestamp(),
    });
  });
}