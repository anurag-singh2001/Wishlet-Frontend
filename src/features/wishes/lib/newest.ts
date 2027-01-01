import { timeLeft } from "@/lib/expiry";

/** The newest wishes that still open. */
export function newestOpen<T extends { createdAt?: string; expiresAt?: string }>(
  wishes: T[],
  count: number,
  now: number,
): T[] {
  return wishes
    .filter((w) => !timeLeft(w.expiresAt, now).expired)
    .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))
    .slice(0, count);
}
