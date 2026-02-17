import { getServerUser } from "@/lib/auth/get-server-user";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getServerUser();

  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Protected route: requires authenticated session.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Server user</CardTitle>
          <CardDescription>Session cookie verified on the server.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-2 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground">uid:</span>
            <span className="font-mono">{user?.uid ?? "-"}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground">email:</span>
            <span className="font-mono">{user?.email ?? "-"}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground">displayName:</span>
            <span className="font-mono">{user?.displayName ?? "-"}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground">roles:</span>
            <span className="font-mono">{(user?.roles ?? []).join(", ") || "-"}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground">perms:</span>
            <span className="font-mono">{(user?.perms ?? []).join(", ") || "-"}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}