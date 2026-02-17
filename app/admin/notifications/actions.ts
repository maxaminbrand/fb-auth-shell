"use server";

import { requireAdmin } from "@/lib/auth/require-admin";
import { adminDb } from "@/lib/firebase/admin";
import { getUserActiveTokens } from "@/lib/notifications/get-user-tokens";
import { sendToTopic, sendToUserTokens } from "@/lib/notifications/send-push";
import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath } from "next/cache";

function normalize(s: unknown, max = 140): string {
  const v = String(s ?? "").trim();
  return v.length > max ? v.slice(0, max) : v;
}

function normalizeLong(s: unknown, max = 500): string {
  const v = String(s ?? "").trim();
  return v.length > max ? v.slice(0, max) : v;
}

async function resolveUid(input: string): Promise<string | null> {
  const q = input.trim();
  if (!q) return null;

  // If it's an email, look up profile
  if (q.includes("@")) {
    const snap = await adminDb.collection("profiles").where("email", "==", q).limit(1).get();
    const doc = snap.docs[0];
    return doc ? doc.id : null;
  }

  // Assume it's a uid
  return q;
}

export async function createTopicAction(formData: FormData) {
  await requireAdmin();

  const key = normalize(formData.get("key"), 64).replace(/\s+/g, "-").toLowerCase();
  const name = normalize(formData.get("name"), 64);
  const description = normalizeLong(formData.get("description"), 240);

  if (!key || !name) return;

  await adminDb.collection("notificationTopics").doc(key).set(
    {
      name,
      description: description || null,
      status: "active",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );
}

export async function setTopicStatusAction(topicKey: string, status: "active" | "archived") {
  await requireAdmin();

  await adminDb.collection("notificationTopics").doc(topicKey).set(
    {
      status,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );
}

export async function createCampaignAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();

  const title = normalize(formData.get("title"), 120);
  const pushTitle = normalize(formData.get("pushTitle"), 120);
  const pushBody = normalizeLong(formData.get("pushBody"), 240);
  const clickUrl = normalize(formData.get("clickUrl"), 240);

  const audienceTypeRaw = normalize(formData.get("audienceType"), 20);
  const audienceValue = normalize(formData.get("audienceValue"), 120);

  const pushEnabled = formData.get("pushEnabled") === "on";
  const inappEnabled = formData.get("inappEnabled") === "on";

  const audienceType =
    audienceTypeRaw === "user" || audienceTypeRaw === "topic" || audienceTypeRaw === "all" ? audienceTypeRaw : "all";

  const uid = audienceType === "user" ? await resolveUid(audienceValue) : null;
  const topicKey = audienceType === "topic" ? audienceValue : null;

  const docRef = await adminDb.collection("notificationCampaigns").add({
    title: title || "Campaign",
    pushTitle: pushTitle || title || "Notification",
    pushBody,
    clickUrl: clickUrl || null,

    audienceType,
    uid: uid || null,
    topicKey: topicKey || null,

    pushEnabled,
    inappEnabled,

    status: "draft",
    createdBy: admin.uid,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });
revalidatePath("/admin/notifications");
  // return { id: docRef.id };
}

export async function sendCampaignAction(campaignId: string) {
  const admin = await requireAdmin();

  const ref = adminDb.collection("notificationCampaigns").doc(campaignId);
  const snap = await ref.get();
  if (!snap.exists) return;

  const c = (snap.data() as any) ?? {};
  if (c.status === "sent" || c.status === "sending") return;

  await ref.set(
    {
      status: "sending",
      sentBy: admin.uid,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  const payload = {
    title: String(c.pushTitle ?? c.title ?? "Notification"),
    body: String(c.pushBody ?? ""),
    clickUrl: typeof c.clickUrl === "string" && c.clickUrl ? c.clickUrl : undefined,
    data: {
      campaignId,
    },
  };

  let targeted = 0;
  let sent = 0;
  let failed = 0;

  const audienceType = String(c.audienceType ?? "all");
  if (audienceType === "all") {
    targeted = -1;
    try {
      await sendToTopic("all", payload);
      sent = 1;
    } catch {
      failed = 1;
    }
  } else if (audienceType === "topic") {
    const topicKey = String(c.topicKey ?? "").trim();
    if (!topicKey) {
      failed = 1;
    } else {
      targeted = -1;
      try {
        await sendToTopic(topicKey, payload);
        sent = 1;
      } catch {
        failed = 1;
      }
    }
  } else if (audienceType === "user") {
    const uid = String(c.uid ?? "").trim();
    if (!uid) {
      failed = 1;
    } else {
      const tokens = await getUserActiveTokens(uid);
      const res = await sendToUserTokens(uid, tokens, payload);
      targeted = res.targeted;
      sent = res.sent;
      failed = res.failed;

      // In-app personal notification
      if (c.inappEnabled) {
        await adminDb.collection("profiles").doc(uid).collection("notifications").add({
          title: payload.title,
          body: payload.body,
          deepLink: payload.clickUrl ?? null,
          campaignId,
          createdAt: FieldValue.serverTimestamp(),
          readAt: null,
        });
      }
    }
  }

  // In-app announcement for "all" / "topic"
  if (c.inappEnabled && (audienceType === "all" || audienceType === "topic")) {
    await adminDb.collection("notificationCampaigns").doc(campaignId).set(
      {
        announcement: true,
      },
      { merge: true }
    );
  }

  await ref.set(
    {
      status: failed ? "failed" : "sent",
      stats: { targeted, sent, failed },
      sentAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );
}

export async function setCampaignStatusAction(campaignId: string, status: "draft" | "cancelled") {
  await requireAdmin();
  await adminDb.collection("notificationCampaigns").doc(campaignId).set(
    {
      status,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );
}