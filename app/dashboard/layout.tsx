import AppShell from "@/components/shell/AppShell";
import { requireAuth } from "@/lib/auth/require-auth";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAuth();
  return (
    <AppShell kind="dashboard">
      {children}
    </AppShell>
  );
}