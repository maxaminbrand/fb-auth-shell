import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/auth/get-server-user";
import LoginForm from "./login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const user = await getServerUser();
  if (user) redirect("/dashboard");
  return <LoginForm />;
}