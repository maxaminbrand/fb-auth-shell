import { requireAuth } from "@/lib/auth/require-auth";
import { adminDb } from "@/lib/firebase/admin";
import MessagesClient from "@/components/messages/MessagesClient";

export const dynamic = "force-dynamic";

export default async function DashboardMessagesPage() {
  const user = await requireAuth();

  const threadId = `support_${user.uid}`;
  const threadRef = adminDb.collection("messageThreads").doc(threadId);
  const threadSnap = await threadRef.get();
  const threadExists = threadSnap.exists;

  const msgsSnap = await threadRef.collection("messages").orderBy("createdAt", "asc").limit(200).get();

  const messages = msgsSnap.docs.map((d) => {
    const data = (d.data() as any) ?? {};
    const createdAtMs = typeof data?.createdAt?.toMillis === "function" ? data.createdAt.toMillis() : 0;
    return {
      id: d.id,
      senderUid: String(data.senderUid ?? ""),
      body: String(data.body ?? ""),
      createdAtMs,
    };
  });

  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Messages</h1>
        <p className="text-sm text-muted-foreground">Your support thread.</p>
      </div>

      <MessagesClient threadId={threadId} threadExists={threadExists} messages={messages} />
    </div>
  );
}