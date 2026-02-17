export type ShellConfig = {
  title: string;
  brandMark: string;
  homeHref: string;
  headerTitle: string;
  headerSubtitle: string;
  nav: {
    href: string;
    label: string;
    icon:
      | "home"
      | "dashboard"
      | "admin"
      | "settings"
      | "messages"
      | "notifications";
  }[];
};

export function getShellConfig(kind: "dashboard" | "admin"): ShellConfig {
  if (kind === "admin") {
    return {
      title: "Admin",
      brandMark: "A",
      homeHref: "/admin",
      headerTitle: "Admin Console",
      headerSubtitle: "Staff tools • gated by admin:access",
      nav: [
        { href: "/admin", label: "Overview", icon: "admin" },
        { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
        { href: "/", label: "Home", icon: "home" },
        { label: "Messages", href: "/admin/messages", icon: "messages" },
        {
          label: "Notifications",
          href: "/admin/notifications",
          icon: "notifications",
        },
      ],
    };
  }

  return {
    title: "Dashboard",
    brandMark: "D",
    homeHref: "/dashboard",
    headerTitle: "Dashboard",
    headerSubtitle: "Authenticated shell • session cookie verified",
    nav: [
      { href: "/dashboard", label: "Overview", icon: "dashboard" },
      { href: "/admin", label: "Admin", icon: "admin" },
      { href: "/", label: "Home", icon: "home" },
      { label: "Messages", href: "/dashboard/messages", icon: "messages" },
      {
        label: "Notifications",
        href: "/dashboard/notifications",
        icon: "notifications",
      },
    ],
  };
}
