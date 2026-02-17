import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function Hero() {
  return (
    <section id="home" className="border-b border-border/70">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-6 py-16 md:grid-cols-2 md:py-24">
        <div className="flex flex-col justify-center">
          <p className="text-sm text-muted-foreground">Next.js 16 • Tailwind v4 • Firebase • motion/react</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">
            A production-ready starter for any website.
          </h1>
          <p className="mt-4 max-w-prose text-base text-muted-foreground">
            Marketing pages + authenticated shells + server-side permissions using Firebase session cookies.
            Extend it into SaaS, internal tools, or content sites.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <Link href="/signup">Get started</Link>
            </Button>
            <Button variant="secondary" asChild>
              <Link href="/login">Sign in</Link>
            </Button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Card className="p-4">
              <div className="text-sm font-medium">Server-first</div>
              <div className="mt-1 text-sm text-muted-foreground">
                Route gating in layouts, verified session cookies in Server Components.
              </div>
            </Card>
            <Card className="p-4">
              <div className="text-sm font-medium">UI-ready</div>
              <div className="mt-1 text-sm text-muted-foreground">
                Professional shells with collapsible sidebar + mobile drawer.
              </div>
            </Card>
          </div>
        </div>

        <div className="flex items-center">
          <div className="w-full rounded-[var(--radius)] border border-border/70 bg-card p-6">
            <div className="text-sm font-medium">What you get</div>
            <ul className="mt-3 grid gap-2 text-sm text-muted-foreground">
              <li>
                <span className="text-primary">●</span> Email/password auth with session cookie exchange
              </li>
              <li>
                <span className="text-primary">●</span> Firestore profiles with roles + perms
              </li>
              <li>
                <span className="text-primary">●</span> /dashboard and /admin shells with gate helpers
              </li>
              <li>
                <span className="text-primary">●</span> Dev-only permissions drawer + dev API
              </li>
            </ul>
            <div className="mt-6 rounded-md border border-border/70 bg-background/40 p-4 text-xs text-muted-foreground">
              Tip: Set <span className="font-mono text-foreground">admin:access</span> via the dev drawer to unlock{" "}
              <span className="font-mono text-foreground">/admin</span>.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}