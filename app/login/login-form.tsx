"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Home } from "lucide-react";

import { firebaseAuth } from "@/lib/firebase/client";
import { cn } from "@/lib/utils";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function LoginForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const canSubmit = useMemo(() => !pending, [pending]);

  async function onSubmit(formData: FormData) {
    setErr(null);
    setPending(true);
    try {
      const email = String(formData.get("email") ?? "").trim();
      const password = String(formData.get("password") ?? "");

      const cred = await signInWithEmailAndPassword(firebaseAuth, email, password);
      const idToken = await cred.user.getIdToken();

      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ idToken })
      });

      if (!res.ok) {
        const j = await res.json().catch(() => null);
        throw new Error(j?.error || "Failed to create session.");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (e: any) {
      setErr(e?.message || "Login failed.");
      setPending(false);
      return;
    }
  }

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col justify-center px-6 py-10">
        <div className="mb-6 flex justify-center">
          <Button
            asChild
            type="button"
            variant="ghost"
            size="icon"
            className="h-14 w-14 rounded-full border border-border/60 bg-background/40"
            aria-label="Home"
          >
            <Link href="/">
              <Home className="h-7 w-7 text-primary" />
            </Link>
          </Button>
        </div>

        <div className="mb-6">
          <p className="text-sm text-muted-foreground">Welcome back</p>
          <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Account login</CardTitle>
            <CardDescription>Use your email and password.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={onSubmit} className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" autoComplete="email" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" name="password" type="password" autoComplete="current-password" required />
              </div>

              {err ? (
                <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {err}
                </div>
              ) : null}

              <Button type="submit" disabled={!canSubmit} className={cn(pending && "opacity-90")}>
                {pending ? "Signing in..." : "Sign in"}
              </Button>

              <div className="text-sm text-muted-foreground">
                Don&apos;t have an account?{" "}
                <a href="/signup" className="font-medium text-primary hover:underline">
                  Create one
                </a>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="mt-6 text-xs text-muted-foreground">
          By continuing, you agree to your site&apos;s terms and privacy policy.
        </div>
      </div>
    </main>
  );
}