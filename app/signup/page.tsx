import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/auth/get-server-user";
import SignupForm from "./signup-form";

export const dynamic = "force-dynamic";

export default async function SignupPage() {
  const user = await getServerUser();
  if (user) redirect("/dashboard");
  return <SignupForm />;
} 