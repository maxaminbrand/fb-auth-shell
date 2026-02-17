import { adminDb } from "@/lib/firebase/admin";
import MessagesAdmin from "@/components/admin/messages/MessagesAdmin";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const snap = await adminDb.collection("messageThreads").orderBy("lastMessageAt", "desc").limit(50).get();

  const threads = snap.docs
    .map((d) => {
      const data = (d.data() as any) ?? {};
      if (data?.kind !== "support") return null;
      const lastMessageAtMs = typeof data?.lastMessageAt?.toMillis === "function" ? data.lastMessageAt.toMillis() : 0;
      return {
        id: d.id,
        userUid: String(data.userUid ?? ""),
        lastMessagePreview: String(data.lastMessagePreview ?? ""),
        lastSenderUid: String(data.lastSenderUid ?? ""),
        lastMessageAtMs,
      };
    })
    .filter(Boolean) as {
    id: string;
    userUid: string;
    lastMessagePreview: string;
    lastSenderUid: string;
    lastMessageAtMs: number;
  }[];

  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Messages</h1>
        <p className="text-sm text-muted-foreground">Send support messages to users and view recent threads.</p>
      </div>

      <MessagesAdmin threads={threads} />
    </div>
  );
}