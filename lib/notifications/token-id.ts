import "server-only";

import { createHash } from "node:crypto";

export function tokenToId(token: string): string {
  return createHash("sha256").update(token).digest("hex").slice(0, 32);
}