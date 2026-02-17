"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const dynamic = "force-static";

export default function OfflinePage() {
  return (
    <div className="mx-auto w-full max-w-md px-6 py-16">
      <Card>
        <CardHeader>
          <CardTitle>You’re offline</CardTitle>
          <CardDescription>Connect to the internet and try again.</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-between gap-3">
          <Button asChild>
            <Link href="/">Go home</Link>
          </Button>
          <Button variant="outline" onClick={() => location.reload()}>
            Retry
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}