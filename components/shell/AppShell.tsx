"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Menu,
  ChevronLeft,
  ChevronRight,
  LogOut,
  LayoutDashboard,
  Shield,
  Home,
  Settings,
  Bell,
  MessageSquare,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { logout } from "@/lib/auth/logout";
import { getShellConfig } from "./shell-config";

const ICONS = {
  home: Home,
  dashboard: LayoutDashboard,
  admin: Shield,
  settings: Settings,
  notifications: Bell,
  messages: MessageSquare,
} as const;

export default function AppShell({
  kind,
  children,
}: {
  kind: "dashboard" | "admin";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const cfg = useMemo(() => getShellConfig(kind), [kind]);
  const [collapsed, setCollapsed] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

async function handleLogout() {
  await fetch("/api/auth/logout", {
    method: "POST",
  });

  window.location.href = "/login";
}

  const Nav = (
    <nav className="grid gap-1">
      {cfg.nav.map((i) => {
        const Icon = ICONS[i.icon];
        const active =
          pathname === i.href || (i.href !== "/" && pathname?.startsWith(i.href));
        return (
          <Link
            key={i.href}
            href={i.href}
              onClick={() => setMobileOpen(false)}
            className={cn(
              "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
              "hover:bg-muted/60",
              active && "bg-muted/70"
            )}
          >
            <Icon
              className={cn(
                "h-4 w-4 text-muted-foreground group-hover:text-foreground",
                active && "text-primary"
              )}
            />
            <span className={cn("truncate", collapsed && "hidden")}>
              {i.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-dvh">
      <div className="flex min-h-dvh">
        <aside
          className={cn(
            "sticky top-0 hidden h-dvh shrink-0 border-r border-border/60 bg-background md:flex md:flex-col",
            collapsed ? "w-[68px]" : "w-[260px]"
          )}
        >
          <div className="flex items-center justify-between gap-2 px-4 py-4">
            <Link href={cfg.homeHref} className="flex items-center gap-2">
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary">
                <span className="text-sm font-semibold">{cfg.brandMark}</span>
              </div>
              <div className={cn("leading-tight", collapsed && "hidden")}>
                <div className="text-sm font-semibold">{cfg.title}</div>
                <div className="text-xs text-muted-foreground">
                  {cfg.headerSubtitle}
                </div>
              </div>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              className={cn("hidden md:inline-flex", collapsed && "rotate-180")}
              onClick={() => setCollapsed((v) => !v)}
              aria-label="Toggle sidebar"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>

          <Separator />

          <div className="flex-1 overflow-auto p-3">{Nav}</div>

          <div className="p-3">
            <Button
              type="button"
              variant="outline"
              className={cn(
                "w-full justify-start text-primary",
                collapsed && "justify-center"
              )}
              disabled={loggingOut}
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
              <span className={cn("ml-2", collapsed && "hidden")}>
                {loggingOut ? "Logging out..." : "Logout"}
              </span>
            </Button>
          </div>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3 md:px-6">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild onClick={() => setMobileOpen(true)}>
                  <Button variant="ghost" size="icon" className="md:hidden">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>

                {/* ✅ SheetContent requires a title prop in your wrapper */}
                <SheetContent
                  side="left"
                  title="Menu"
                  className="w-[280px] p-0"
                >
                  <div className="flex items-center gap-2 px-4 py-4">
                    <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary">
                      <span className="text-sm font-semibold">
                        {cfg.brandMark}
                      </span>
                    </div>
                    <div className="leading-tight">
                      <div className="text-sm font-semibold">{cfg.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {cfg.headerSubtitle}
                      </div>
                    </div>
                  </div>

                  <Separator />
                  <div className="p-3">{Nav}</div>
                  <Separator />

                  <div className="p-3">
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full justify-start text-primary"
                      disabled={loggingOut}
                      onClick={handleLogout}
                    >
                      <LogOut className="h-4 w-4" />
                      <span className="ml-2">
                        {loggingOut ? "Logging out..." : "Logout"}
                      </span>
                    </Button>
                  </div>
                </SheetContent>
              </Sheet>

              <div className="min-w-0">
                <div className="truncate text-sm font-semibold">
                  {cfg.headerTitle}
                </div>
                <div className="truncate text-xs text-muted-foreground">
                  {cfg.headerSubtitle}
                </div>
              </div>

              <div className="ml-auto" />
            </div>
          </header>

          <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-6">
            {children}
          </div>

          <footer className="border-t border-border/60">
            <div className="mx-auto w-full max-w-6xl px-4 py-4 text-xs text-muted-foreground md:px-6">
              Built on Next.js • Firebase • Radix UI • Tailwind
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}