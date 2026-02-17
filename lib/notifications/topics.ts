import "server-only";

import { adminMessaging } from "@/lib/firebase/admin";

export async function subscribeTokensToTopic(tokens: string[], topic: string) {
  if (!tokens.length) return;
  // FCM topic name constraints: no spaces
  await adminMessaging.subscribeToTopic(tokens, topic);
}

export async function unsubscribeTokensFromTopic(tokens: string[], topic: string) {
  if (!tokens.length) return;
  await adminMessaging.unsubscribeFromTopic(tokens, topic);
}