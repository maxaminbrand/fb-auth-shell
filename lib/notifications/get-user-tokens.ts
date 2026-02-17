import "server-only";

import { adminDb } from "@/lib/firebase/admin";

export type UserFcmToken = {
  id: string;
  token: string;
  deviceId: string | null;
  platform: "web" | "ios" | "android" | "unknown";
};

export async function getUserActiveTokens(uid: string): Promise<UserFcmToken[]> {
  const snap = await adminDb
    .collection("profiles")
    .doc(uid)
    .collection("fcmTokens")
    .where("status", "==", "active")
    .get();

  const out: UserFcmToken[] = [];
  for (const doc of snap.docs) {
    const d = doc.data() as any;
    if (typeof d?.token !== "string" || !d.token) continue;
    out.push({
      id: doc.id,
      token: d.token,
      deviceId: typeof d.deviceId === "string" ? d.deviceId : null,
      platform: d.platform === "web" || d.platform === "ios" || d.platform === "android" ? d.platform : "unknown",
    });
  }
  return out;
}