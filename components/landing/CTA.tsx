import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function CTA() {
  return (
    <section id="cta" className="border-b border-border/70">
      <div className="mx-auto w-full max-w-6xl px-6 py-14 md:py-20">
        <Card className="flex flex-col items-start justify-between gap-6 p-6 md:flex-row md:items-center md:p-8">
          <div>
            <h3 className="text-xl font-semibold tracking-tight">Ready to ship?</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Create an account, land in the dashboard, then promote yourself into admin in dev.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button asChild>
              <Link href="/signup">Create account</Link>
            </Button>
            <Button variant="secondary" asChild>
              <Link href="/dashboard">Go to dashboard</Link>
            </Button>
          </div>
        </Card>
      </div>
    </section>
  );
}