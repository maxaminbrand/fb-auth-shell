"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { getOrCreateDeviceId } from "@/lib/notifications/device-id";
import { getFcmToken, requestPushPermission } from "@/lib/notifications/fcm-client";

export type Topic = {
  key: string;
  name: string;
  description?: string | null;
};

export default function PushSettings({
  topics,
  initialOptIn,
}: {
  topics: Topic[];
  initialOptIn: Record<string, { enabled?: boolean }>;
}) {
  const [permission, setPermission] = useState<NotificationPermission>(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return "default";
    return Notification.permission;
  });

  const [enabled, setEnabled] = useState(false);
  const [activeTokens, setActiveTokens] = useState<number>(0);
  const [optIn, setOptIn] = useState<Record<string, boolean>>(() => {
    const out: Record<string, boolean> = {};
    for (const t of topics) out[t.key] = !!initialOptIn?.[t.key]?.enabled;
    return out;
  });

  const [pending, startTransition] = useTransition();

  const canPush = useMemo(
    () =>
      process.env.NODE_ENV === "production" &&
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      "Notification" in window,
    []
  );

  async function refreshStatus() {
    try {
      const res = await fetch("/api/notifications/status", { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      setEnabled(!!json.enabled);
      setActiveTokens(Number(json.activeTokens ?? 0));
      const perm = (json.permission as NotificationPermission | undefined) ?? "default";
      setPermission(perm);
      const nextOpt: Record<string, boolean> = {};
      const topicsOptIn = (json.topicsOptIn ?? {}) as Record<string, { enabled?: boolean }>;
      for (const t of topics) nextOpt[t.key] = !!topicsOptIn?.[t.key]?.enabled;
      setOptIn(nextOpt);
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    refreshStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function enablePush() {
    if (!canPush) return;

    const perm = await requestPushPermission();
    setPermission(perm);
    if (perm !== "granted") return;

    const reg = await navigator.serviceWorker.ready;
    const tokenRes = await getFcmToken(reg);
    if (!tokenRes?.token) return;

    const deviceId = getOrCreateDeviceId();

    await fetch("/api/notifications/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: tokenRes.token,
        deviceId,
        platform: "web",
        userAgent: navigator.userAgent,
      }),
    });

    await refreshStatus();
  }

  async function toggleTopic(topicKey: string, nextEnabled: boolean) {
    startTransition(async () => {
      setOptIn((prev) => ({ ...prev, [topicKey]: nextEnabled }));

      await fetch("/api/notifications/topic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topicKey, enabled: nextEnabled }),
      });

      await refreshStatus();
    });
  }

  return (
    <div className="grid gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Push notifications</CardTitle>
          <CardDescription>
            Enable web push notifications on this device.{" "}
            {process.env.NODE_ENV !== "production" ? (
              <span className="text-muted-foreground">(Disabled in development)</span>
            ) : null}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground">Permission:</span>
            <span className={cn(permission === "granted" ? "text-primary" : "text-foreground")}>{permission}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground">Enabled:</span>
            <span className={cn(enabled ? "text-primary" : "text-foreground")}>{enabled ? "Yes" : "No"}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground">Active device tokens:</span>
            <span className="font-mono">{activeTokens}</span>
          </div>

          <div className="pt-2">
            <Button onClick={enablePush} disabled={!canPush || pending}>
              Enable on this device
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Topics</CardTitle>
          <CardDescription>Opt in to specific notification topics.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          {!topics.length ? (
            <div className="text-sm text-muted-foreground">No topics available.</div>
          ) : (
            <div className="grid gap-3">
              {topics.map((t, idx) => {
                const isOn = !!optIn[t.key];
                return (
                  <div key={t.key} className="rounded-lg border border-border/60 p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium">{t.name}</div>
                        {t.description ? <div className="mt-1 text-xs text-muted-foreground">{t.description}</div> : null}
                      </div>
                      <Button
                        variant={isOn ? "default" : "outline"}
                        className={cn(!isOn && "text-primary")}
                        onClick={() => toggleTopic(t.key, !isOn)}
                        disabled={pending}
                      >
                        {isOn ? "Opted in" : "Opt in"}
                      </Button>
                    </div>
                    {idx !== topics.length - 1 ? <Separator className="mt-3" /> : null}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}