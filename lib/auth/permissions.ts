export function derivePermsFromRoles(roles: string[]): string[] {
  const set = new Set<string>();
  set.add("app:access");

  for (const raw of roles || []) {
    const role = String(raw || "").trim().toLowerCase();
    if (!role) continue;

    if (role === "owner") set.add("owner:access");
    if (role === "staff") set.add("admin:access");
    if (role === "dev") set.add("dev:access");
  }

  return Array.from(set);
}