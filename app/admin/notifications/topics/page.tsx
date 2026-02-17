import { adminDb } from "@/lib/firebase/admin";
import TopicsAdmin from "@/components/admin/notifications/TopicsAdmin";

export const dynamic = "force-dynamic";

export default async function AdminTopicsPage() {
  const snap = await adminDb.collection("notificationTopics").orderBy("name", "asc").get();
  const topics = snap.docs.map((d) => {
    const data = (d.data() as any) ?? {};
    return {
      key: d.id,
      name: String(data.name ?? d.id),
      description: typeof data.description === "string" ? data.description : null,
      status: String(data.status ?? "active"),
    };
  });

  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Notification topics</h1>
        <p className="text-sm text-muted-foreground">Users opt in to topics; admins send campaigns to topics.</p>
      </div>

      <TopicsAdmin topics={topics} />
    </div>
  );
}