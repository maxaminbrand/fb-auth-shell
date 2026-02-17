"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { createCampaignAction, sendCampaignAction, setCampaignStatusAction } from "@/app/admin/notifications/actions";

export type TopicRow = { key: string; name: string };
export type CampaignRow = {
  id: string;
  title: string;
  pushTitle: string;
  pushBody: string;
  clickUrl: string | null;
  audienceType: "all" | "topic" | "user";
  uid: string | null;
  topicKey: string | null;
  status: string;
  inappEnabled: boolean;
  pushEnabled: boolean;
  createdAtMs: number;
};

export default function NotificationsAdmin({ topics, campaigns }: { topics: TopicRow[]; campaigns: CampaignRow[] }) {
  const [audienceType, setAudienceType] = useState<"all" | "topic" | "user">("all");
  const [audienceValue, setAudienceValue] = useState("");

  const audienceLabel = useMemo(() => {
    if (audienceType === "all") return "All users (topic: all)";
    if (audienceType === "topic") return "Topic opt-in";
    return "Individual user";
  }, [audienceType]);

  const topicName = useMemo(() => {
    const found = topics.find((t) => t.key === audienceValue);
    return found?.name ?? audienceValue;
  }, [topics, audienceValue]);

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Create campaign</CardTitle>
          <CardDescription>Send push and/or in-app notifications to users, topics, or everyone.</CardDescription>
        </CardHeader>

        <CardContent>
          <form action={createCampaignAction} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Internal title</Label>
              <Input id="title" name="title" placeholder="Spring promo • v1" required />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="pushTitle">Notification title</Label>
              <Input id="pushTitle" name="pushTitle" placeholder="New deal available" required />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="pushBody">Notification body</Label>
              <Textarea id="pushBody" name="pushBody" placeholder="Tap to view details." required />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="clickUrl">Click URL</Label>
              <Input id="clickUrl" name="clickUrl" placeholder="/dashboard/notifications" />
            </div>

            <div className="grid gap-2">
              <Label>Audience</Label>
              <div className="flex flex-wrap items-center gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="text-primary">
                      {audienceLabel}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-56">
                    <DropdownMenuLabel>Audience type</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onSelect={() => {
                        setAudienceType("all");
                        setAudienceValue("");
                      }}
                    >
                      All users
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => {
                        setAudienceType("topic");
                        setAudienceValue(topics[0]?.key ?? "");
                      }}
                    >
                      Topic
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => {
                        setAudienceType("user");
                        setAudienceValue("");
                      }}
                    >
                      User
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                {audienceType === "topic" ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className={cn("text-primary", !audienceValue && "opacity-70")}>
                        {audienceValue ? topicName : "Select topic"}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-64">
                      <DropdownMenuLabel>Topics</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {topics.map((t) => (
                        <DropdownMenuItem key={t.key} onSelect={() => setAudienceValue(t.key)}>
                          {t.name}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : null}

                {audienceType === "user" ? (
                  <Input
                    name="audienceValueInput"
                    placeholder="uid or email"
                    value={audienceValue}
                    onChange={(e) => setAudienceValue(e.target.value)}
                    className="max-w-xs"
                  />
                ) : null}
              </div>

              <input type="hidden" name="audienceType" value={audienceType} />
              <input
                type="hidden"
                name="audienceValue"
                value={audienceType === "user" ? audienceValue : audienceType === "topic" ? audienceValue : ""}
              />
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="pushEnabled" defaultChecked className="accent-[var(--primary)]" />
                Push (FCM)
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="inappEnabled" defaultChecked className="accent-[var(--primary)]" />
                In-app
              </label>
            </div>

            <div className="flex items-center gap-2">
              <Button type="submit">Create</Button>
              <Button asChild variant="outline" className="text-primary">
                <Link href="/admin/notifications/topics">Manage topics</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent campaigns</CardTitle>
          <CardDescription>Draft, send, and track delivery status.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          {!campaigns.length ? (
            <div className="text-sm text-muted-foreground">No campaigns yet.</div>
          ) : (
            campaigns.map((c) => {
              const send = sendCampaignAction.bind(null, c.id);
              const cancel = setCampaignStatusAction.bind(null, c.id, "cancelled");

              const audience =
                c.audienceType === "all"
                  ? "All users"
                  : c.audienceType === "topic"
                  ? `Topic: ${c.topicKey ?? "-"}`
                  : `User: ${c.uid ?? "-"}`;

              return (
                <div key={c.id} className="rounded-lg border border-border/60 p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">{c.title}</div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        {audience} •{" "}
                        <span className={cn(c.status === "sent" ? "text-primary" : "text-foreground")}>{c.status}</span>
                      </div>
                      <div className="mt-2 text-sm">{c.pushTitle}</div>
                      {c.pushBody ? <div className="mt-1 text-sm text-muted-foreground">{c.pushBody}</div> : null}
                      {c.clickUrl ? <div className="mt-1 text-xs text-muted-foreground">Link: {c.clickUrl}</div> : null}
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <form action={send}>
                        <Button type="submit" disabled={c.status !== "draft"}>
                          Send
                        </Button>
                      </form>
                      <form action={cancel}>
                        <Button
                          type="submit"
                          variant="outline"
                          className="text-primary"
                          disabled={c.status !== "draft"}
                        >
                          Cancel
                        </Button>
                      </form>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}