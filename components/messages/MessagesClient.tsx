"use client";

import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { sendReplyAction } from "@/app/dashboard/messages/actions";
import { cn } from "@/lib/utils";

export default function MessagesClient({
  threadId,
  threadExists,
  messages,
}: {
  threadId: string;
  threadExists: boolean;
  messages: { id: string; senderUid: string; body: string; createdAtMs: number }[];
}) {
  const last = useMemo(() => messages[messages.length - 1], [messages]);

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Thread</CardTitle>
          <CardDescription>
            {threadExists ? (
              <>
                Thread ID: <span className="font-mono">{threadId}</span>
              </>
            ) : (
              "No messages yet."
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          {!messages.length ? (
            <div className="text-sm text-muted-foreground">No messages.</div>
          ) : (
            <div className="grid gap-2">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={cn("rounded-lg border border-border/60 p-3", m.id === last?.id && "bg-primary/5")}
                >
                  <div className="text-xs text-muted-foreground">
                    <span className="font-mono">{m.senderUid}</span>
                  </div>
                  <div className="mt-1 whitespace-pre-wrap text-sm">{m.body}</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Reply</CardTitle>
          <CardDescription>Send a message to support.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={sendReplyAction} className="grid gap-3">
            <Textarea name="body" placeholder="Write your reply…" required />
            <Button type="submit">Send</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}