import { requireAuth } from "@/lib/auth/require-auth";
import { adminDb } from "@/lib/firebase/admin";
import PushSettings from "@/components/notifications/PushSettings";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FieldValue } from "firebase-admin/firestore";

export const dynamic = "force-dynamic";

type TopicRow = { key: string; name: string; description?: string | null };

export default async function DashboardNotificationsPage() {
  const user = await requireAuth();

  const profileSnap = await adminDb.collection("profiles").doc(user.uid).get();
  const profile = (profileSnap.data() as any) ?? {};
  const topicsOptIn = (profile?.topicsOptIn ?? {}) as Record<string, { enabled?: boolean }>;

  const topicsSnap = await adminDb.collection("notificationTopics").where("status", "==", "active").get();
  const topics: TopicRow[] = topicsSnap.docs
    .map((d) => {
      const data = (d.data() as any) ?? {};
      return {
        key: d.id,
        name: String(data.name ?? d.id),
        description: typeof data.description === "string" ? data.description : null,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  // Personal notifications
  const personalSnap = await adminDb
    .collection("profiles")
    .doc(user.uid)
    .collection("notifications")
    .orderBy("createdAt", "desc")
    .limit(25)
    .get();

  const personal = personalSnap.docs.map((d) => {
    const data = (d.data() as any) ?? {};
    const createdAtMs = typeof data?.createdAt?.toMillis === "function" ? data.createdAt.toMillis() : 0;
    return {
      id: d.id,
      title: String(data.title ?? "Notification"),
      body: String(data.body ?? ""),
      deepLink: typeof data.deepLink === "string" ? data.deepLink : null,
      createdAtMs,
      readAtMs: typeof data?.readAt?.toMillis === "function" ? data.readAt.toMillis() : null,
    };
  });

  // Global announcements (sent campaigns with in-app enabled)
  const campaignsSnap = await adminDb.collection("notificationCampaigns").orderBy("sentAt", "desc").limit(50).get();

  const announcements = campaignsSnap.docs
    .map((d) => {
      const data = (d.data() as any) ?? {};
      if (data?.status !== "sent") return null;
      if (!data?.inappEnabled) return null;

      const audienceType = String(data.audienceType ?? "");
      const topicKey = typeof data.topicKey === "string" ? data.topicKey : null;
      const sentAtMs = typeof data?.sentAt?.toMillis === "function" ? data.sentAt.toMillis() : 0;

      const include =
        audienceType === "all" || (audienceType === "topic" && topicKey && !!topicsOptIn?.[topicKey]?.enabled);

      if (!include) return null;

      return {
        id: d.id,
        title: String(data.pushTitle ?? data.title ?? "Announcement"),
        body: String(data.pushBody ?? ""),
        deepLink: typeof data.clickUrl === "string" ? data.clickUrl : null,
        sentAtMs,
      };
    })
    .filter(Boolean) as { id: string; title: string; body: string; deepLink: string | null; sentAtMs: number }[];

  // Touch profile to ensure collection exists for new users (no-op merge)
  await adminDb.collection("profiles").doc(user.uid).set({ lastSeenAt: FieldValue.serverTimestamp() }, { merge: true });

  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Notifications</h1>
        <p className="text-sm text-muted-foreground">Manage push notifications and view recent updates.</p>
      </div>

      <div className="grid gap-6">
        <PushSettings topics={topics} initialOptIn={topicsOptIn} />

        <Card>
          <CardHeader>
            <CardTitle>Announcements</CardTitle>
            <CardDescription>In-app announcements for all users or your opted-in topics.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {!announcements.length ? (
              <div className="text-sm text-muted-foreground">No announcements yet.</div>
            ) : (
              announcements.map((a) => (
                <div key={a.id} className="rounded-lg border border-border/60 p-3">
                  <div className="text-sm font-medium">{a.title}</div>
                  {a.body ? <div className="mt-1 text-sm text-muted-foreground">{a.body}</div> : null}
                  {a.deepLink ? (
                    <div className="mt-2">
                      <Button asChild variant="outline" className="text-primary">
                        <a href={a.deepLink}>Open</a>
                      </Button>
                    </div>
                  ) : null}
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your notifications</CardTitle>
            <CardDescription>Personal notifications sent directly to you.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {!personal.length ? (
              <div className="text-sm text-muted-foreground">No personal notifications yet.</div>
            ) : (
              personal.map((n) => (
                <div key={n.id} className="rounded-lg border border-border/60 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">{n.title}</div>
                      {n.body ? <div className="mt-1 text-sm text-muted-foreground">{n.body}</div> : null}
                    </div>
                    {n.readAtMs ? <span className="text-xs text-muted-foreground">Read</span> : <span className="text-xs text-primary">New</span>}
                  </div>
                  {n.deepLink ? (
                    <div className="mt-2">
                      <Button asChild variant="outline" className="text-primary">
                        <a href={n.deepLink}>Open</a>
                      </Button>
                    </div>
                  ) : null}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}