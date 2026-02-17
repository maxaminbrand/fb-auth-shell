"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, Wrench } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type ProfileDto = {
  roles?: { current?: string[] };
  perms?: string[];
  email?: string | null;
  displayName?: string | null;
};

function parseList(value: string): string[] {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function DevPermissionsDrawer() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [profile, setProfile] = useState<ProfileDto | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const rolesStr = useMemo(() => (profile?.roles?.current ?? []).join(", "), [profile]);
  const permsStr = useMemo(() => (profile?.perms ?? []).join(", "), [profile]);

  const [rolesInput, setRolesInput] = useState("");
  const [permsInput, setPermsInput] = useState("");

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    setErr(null);
    setPending(true);

    fetch("/api/dev/profile", { method: "GET", cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error((await r.text()) || "Failed to load profile");
        return r.json();
      })
      .then((j) => {
        if (cancelled) return;
        const p = (j?.profile ?? null) as ProfileDto | null;
        setProfile(p);
        setRolesInput((p?.roles?.current ?? []).join(", "));
        setPermsInput((p?.perms ?? []).join(", "));
      })
      .catch((e: any) => {
        if (cancelled) return;
        setErr(e?.message || "Failed to load profile");
      })
      .finally(() => {
        if (cancelled) return;
        setPending(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open]);

  async function save() {
    setErr(null);
    setPending(true);
    try {
      const roles = parseList(rolesInput);
      const perms = parseList(permsInput);

      const res = await fetch("/api/dev/profile", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ roles, perms })
      });

      if (!res.ok) {
        const t = await res.text().catch(() => "");
        throw new Error(t || "Failed to update profile");
      }

      const j = await res.json().catch(() => null);
      const p = (j?.profile ?? null) as ProfileDto | null;
      setProfile(p);
      router.refresh();
    } catch (e: any) {
      setErr(e?.message || "Save failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button type="button" variant="ghost" size="icon" aria-label="Developer permissions drawer">
          <Wrench className="h-5 w-5 text-primary" />
        </Button>
      </SheetTrigger>

      <SheetContent side="right" title="Developer Tools">
        <div className="mb-4 flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          <div>
            <div className="text-sm font-semibold tracking-tight">Permissions (dev only)</div>
            <div className="text-xs text-muted-foreground">This drawer and API 404 in production.</div>
          </div>
        </div>

        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="text-sm">Current</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 text-xs text-muted-foreground">
            <div>
              roles: <span className="font-mono text-foreground">{rolesStr || "—"}</span>
            </div>
            <div>
              perms: <span className="font-mono text-foreground">{permsStr || "—"}</span>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="roles">roles (comma-separated)</Label>
            <Input
              id="roles"
              value={rolesInput}
              onChange={(e) => setRolesInput(e.target.value)}
              placeholder="owner, staff, dev"
            />
            <p className="text-xs text-muted-foreground">
              Phase 1 mapping: <span className="font-mono text-foreground">owner→owner:access</span>,{" "}
              <span className="font-mono text-foreground">staff→admin:access</span>,{" "}
              <span className="font-mono text-foreground">dev→dev:access</span>, plus{" "}
              <span className="font-mono text-foreground">app:access</span>.
            </p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="perms">perms (comma-separated)</Label>
            <Textarea
              id="perms"
              rows={4}
              value={permsInput}
              onChange={(e) => setPermsInput(e.target.value)}
              placeholder="app:access, admin:access"
            />
            <p className="text-xs text-muted-foreground">
              If you set perms manually here, you control gating regardless of role names.
            </p>
          </div>

          {err ? (
            <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {err}
            </div>
          ) : null}

          <Button type="button" onClick={save} disabled={pending} className={cn(pending && "opacity-90")}>
            {pending ? "Saving..." : "Save & reload"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}