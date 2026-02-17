import Header from "@/components/landing/header";
import type { AnimatedNavLinkProps } from "@/components/landing/animated-nav-link";
import { getServerUser } from "@/lib/auth/get-server-user";

export default async function LandingHeader() {
  const user = await getServerUser();

  return <Header />;
}