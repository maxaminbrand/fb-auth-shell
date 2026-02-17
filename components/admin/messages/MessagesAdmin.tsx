"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { sendSupportMessageAction } from "@/app/admin/messages/actions";

export default function MessagesAdmin({
  threads,
}: {
  threads: { id: string; userUid: string; lastMessagePreview: string; lastSenderUid: string; lastMessageAtMs: number }[];
}) {
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Send message</CardTitle>
          <CardDescription>Send a support message to a user by uid or email.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={sendSupportMessageAction} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="target">User (uid or email)</Label>
              <Input id="target" name="target" placeholder="uid or email@example.com" required />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="body">Message</Label>
              <Textarea id="body" name="body" placeholder="Write your message…" required />
            </div>

            <Button type="submit">Send</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent threads</CardTitle>
          <CardDescription>Latest support threads (preview + last sender).</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          {!threads.length ? (
            <div className="text-sm text-muted-foreground">No threads yet.</div>
          ) : (
            threads.map((t) => (
              <div key={t.id} className="rounded-lg border border-border/60 p-3">
                <div className="text-sm font-medium">
                  User: <span className="font-mono">{t.userUid}</span>
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                  Last sender: <span className="font-mono">{t.lastSenderUid}</span>
                </div>
                {t.lastMessagePreview ? <div className="mt-2 text-sm text-muted-foreground">{t.lastMessagePreview}</div> : null}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}