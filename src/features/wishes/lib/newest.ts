import { isOver, resolveEnd } from "./expiry-source";

/** The newest wishes, without those the account's list says have ended. */
export function newestOpen<
  T extends { createdAt?: string; expiresAt?: string; summary?: { expiresAt: string | null } },
>(wishes: T[], count: number, now: number): T[] {
  return wishes
    .filter((w) => !isOver(resolveEnd({ saved: w.expiresAt, summary: w.summary }), now))
    .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))
    .slice(0, count);
}
