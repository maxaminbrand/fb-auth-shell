"use client";

import { getMessaging, getToken, isSupported, type Messaging } from "firebase/messaging";
import { firebaseApp } from "@/lib/firebase/client";

async function getMessagingSafe(): Promise<Messaging | null> {
  const supported = await isSupported().catch(() => false);
  if (!supported) return null;
  return getMessaging(firebaseApp);
}

export async function requestPushPermission(): Promise<NotificationPermission> {
  if (typeof window === "undefined" || !("Notification" in window)) return "denied";
  if (Notification.permission === "granted") return "granted";
  return await Notification.requestPermission();
}

export async function getFcmToken(
  reg: ServiceWorkerRegistration
): Promise<{ token: string; vapidKey: string | null } | null> {
  const messaging = await getMessagingSafe();
  if (!messaging) return null;

  const res = await fetch("/api/notifications/public-config", { cache: "no-store" });
  const json = await res.json();
  const vapidKey = (json?.vapidKey as string | undefined) ?? null;
  if (!vapidKey) return null;

  const token = await getToken(messaging, {
    vapidKey,
    serviceWorkerRegistration: reg,
  });

  if (!token) return null;
  return { token, vapidKey };
}