"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { createTopicAction, setTopicStatusAction } from "@/app/admin/notifications/actions";
import { cn } from "@/lib/utils";

export default function TopicsAdmin({
  topics,
}: {
  topics: { key: string; name: string; description: string | null; status: string }[];
}) {
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Create topic</CardTitle>
          <CardDescription>Topics are user opt-in audiences for targeted notifications.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={createTopicAction} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="key">Key</Label>
              <Input id="key" name="key" placeholder="deals-weekly" required />
              <div className="text-xs text-muted-foreground">Lowercase, no spaces (use hyphens).</div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="name">Display name</Label>
              <Input id="name" name="name" placeholder="Weekly deals" required />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" placeholder="Get weekly updates on negotiated deals." />
            </div>

            <div className="flex items-center gap-2">
              <Button type="submit">Create</Button>
              <Button asChild variant="outline" className="text-primary">
                <Link href="/admin/notifications">Back</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Topics</CardTitle>
          <CardDescription>Archive topics to stop new opt-ins and sending.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          {!topics.length ? (
            <div className="text-sm text-muted-foreground">No topics yet.</div>
          ) : (
            topics.map((t) => {
              const activate = setTopicStatusAction.bind(null, t.key, "active");
              const archive = setTopicStatusAction.bind(null, t.key, "archived");
              const isActive = t.status === "active";

              return (
                <div key={t.key} className="rounded-lg border border-border/60 p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">{t.name}</div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        <span className="font-mono">{t.key}</span> •{" "}
                        <span className={cn(isActive ? "text-primary" : "text-muted-foreground")}>{t.status}</span>
                      </div>
                      {t.description ? <div className="mt-2 text-sm text-muted-foreground">{t.description}</div> : null}
                    </div>

                    <div className="flex items-center gap-2">
                      <form action={activate}>
                        <Button type="submit" variant="outline" className="text-primary" disabled={isActive}>
                          Activate
                        </Button>
                      </form>
                      <form action={archive}>
                        <Button type="submit" variant="outline" className="text-primary" disabled={!isActive}>
                          Archive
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