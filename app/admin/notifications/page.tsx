import NotificationsAdmin from "@/components/admin/notifications/NotificationsAdmin";
import { adminDb } from "@/lib/firebase/admin";

export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage() {
  const topicsSnap = await adminDb.collection("notificationTopics").orderBy("name", "asc").get();
  const topics = topicsSnap.docs.map((d) => {
    const data = (d.data() as any) ?? {};
    return { key: d.id, name: String(data.name ?? d.id) };
  });

  const campaignsSnap = await adminDb.collection("notificationCampaigns").orderBy("createdAt", "desc").limit(25).get();
  const campaigns = campaignsSnap.docs.map((d) => {
    const data = (d.data() as any) ?? {};
    const createdAtMs = typeof data?.createdAt?.toMillis === "function" ? data.createdAt.toMillis() : 0;
    return {
      id: d.id,
      title: String(data.title ?? "Campaign"),
      pushTitle: String(data.pushTitle ?? ""),
      pushBody: String(data.pushBody ?? ""),
      clickUrl: typeof data.clickUrl === "string" ? data.clickUrl : null,
      audienceType: (data.audienceType === "all" || data.audienceType === "topic" || data.audienceType === "user"
        ? data.audienceType
        : "all") as "all" | "topic" | "user",
      uid: typeof data.uid === "string" ? data.uid : null,
      topicKey: typeof data.topicKey === "string" ? data.topicKey : null,
      status: String(data.status ?? "draft"),
      inappEnabled: !!data.inappEnabled,
      pushEnabled: !!data.pushEnabled,
      createdAtMs,
    };
  });

  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Notifications</h1>
        <p className="text-sm text-muted-foreground">Create campaigns, manage topics, and send push notifications.</p>
      </div>

      <NotificationsAdmin topics={topics} campaigns={campaigns} />
    </div>
  );
}