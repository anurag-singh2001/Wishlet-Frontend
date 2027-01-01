import { cleanEvent, cleanVisit, type InsightEvent, type Visit } from "./contract";
import type { SafeStore } from "./storage";

const QUEUE_KEY = "wishlet:waiting";
export const MAX_WAITING = 50;

/** A visit waiting to be sent, with one of its events or none. */
export interface Waiting {
  visit: Visit;
  event: InsightEvent | null;
}

/** `held` = they wait to learn whether the signed-in account is an admin. */
export interface Stored {
  held: boolean;
  items: Waiting[];
}

/** Keeps the queue for the next page load; an empty one is removed. */
export function writeQueue(session: SafeStore, { held, items }: Stored): void {
  if (items.length === 0) session.remove(QUEUE_KEY);
  else session.set(QUEUE_KEY, JSON.stringify({ held, items }));
}

/** What an earlier load left behind, rebuilt from known fields. */
export function readQueue(session: SafeStore): Stored {
  try {
    const raw = JSON.parse(session.get(QUEUE_KEY) ?? "null") as {
      held?: unknown;
      items?: { visit?: unknown; event?: unknown }[];
    } | null;
    const items = (raw?.items ?? []).slice(0, MAX_WAITING).flatMap((item) => {
      const visit = cleanVisit(item.visit);
      const event = item.event === null ? null : cleanEvent(item.event);
      return visit && (event || item.event === null) ? [{ visit, event }] : [];
    });
    return { held: raw?.held === true, items };
  } catch {
    return { held: false, items: [] };
  }
}
