import { timeLeft } from "@/lib/expiry";

export interface WishEnd {
  expiresAt?: string;
  /** The server said so. A date kept on this device is only a memory of it. */
  confirmed: boolean;
}

interface Sources {
  /** The date saved on this device. */
  saved?: string;
  /** From the account's list. */
  summary?: { expiresAt: string | null };
  /** From the wish's stats. */
  stats?: { expiresAt?: string | null };
}

/** The server's date wins over the one saved on this device. */
export function resolveEnd({ saved, summary, stats }: Sources): WishEnd {
  const server = summary ?? stats;
  // An older backend may leave the date out of the stats.
  if (!server || server.expiresAt === undefined) return { expiresAt: saved, confirmed: false };
  return { expiresAt: server.expiresAt ?? undefined, confirmed: true };
}

/** Ended according to the server's date. A saved date alone never says so. */
export function isOver(end: WishEnd, now?: number): boolean {
  return end.confirmed && timeLeft(end.expiresAt, now).expired;
}

/** What to print: a passed date the server has not confirmed is not shown at all. */
export function shownEnd(end: WishEnd, now?: number): string | undefined {
  return end.confirmed || !timeLeft(end.expiresAt, now).expired ? end.expiresAt : undefined;
}

/** Whether this answer means the wish has ended or no longer exists. */
export function saysGone(error: unknown): boolean {
  return error instanceof Error && ["NOT_FOUND", "EXPIRED"].includes(error.message);
}
