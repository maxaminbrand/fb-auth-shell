import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Admin</h1>
        <p className="text-sm text-muted-foreground">Protected route: requires admin:access permission.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Admin shell</CardTitle>
          <CardDescription>Use this space for staff tooling, dashboards, and back-office UI.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Add routes under <span className="font-mono text-foreground">/app/admin</span>.
        </CardContent>
      </Card>
    </div>
  );
}