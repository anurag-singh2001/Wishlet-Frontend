import {
  cleanEvent,
  cleanVisit,
  MAX_EVENTS,
  type InsightEvent,
  type EventName,
  type Props,
  type Visit,
} from "./contract";
import { MAX_WAITING, readQueue, writeQueue, type Waiting } from "./queue";
import { landingFor, slugFor, sourceFor, type PageInfo } from "./source";
import { safeStore, uuid } from "./storage";

export const VISIT_IDLE_MS = 30 * 60_000;
export const SEND_DELAY_MS = 5_000;
export const NO_INSIGHTS_KEY = "wishlet:no-insights";
const VISITOR_KEY = "wishlet:visitor";
const VISIT_KEY = "wishlet:visit";

export interface TrackerDeps {
  local: () => Storage;
  session: () => Storage;
  now: () => number;
  page: () => PageInfo;
  send: (body: string) => void;
  /** Runs `fn` later and returns a cancel function. */
  timer: (fn: () => void, ms: number) => () => void;
  /** False on localhost, in previews and on the server. */
  enabled: () => boolean;
  hasSession: () => boolean;
}

interface VisitRecord {
  visit: Visit;
  lastAt: number;
  wanted: boolean;
  /** A design has been counted in this visit. */
  designed: boolean;
}

export function createTracker(deps: TrackerDeps) {
  const local = safeStore(deps.local);
  const session = safeStore(deps.session);
  let queue: Waiting[] = [];
  let cancelSend: (() => void) | null = null;
  /** Signed in, and `/me` has not said "not admin" yet: nothing is sent. */
  let held = false;
  /** The referrer only describes the visit that begins with this page load. */
  let firstPage = true;

  const off = (): boolean => !deps.enabled() || local.get(NO_INSIGHTS_KEY) !== null;

  const persist = (): void => writeQueue(session, { held, items: queue });

  function clear(): void {
    queue = [];
    cancelSend?.();
    cancelSend = null;
    persist();
  }

  function flush(): void {
    if (held) return;
    const waiting = queue;
    clear();
    if (off()) return;
    for (const id of new Set(waiting.map((w) => w.visit.id))) {
      const mine = waiting.filter((w) => w.visit.id === id);
      const events = mine.flatMap((w) => (w.event ? [w.event] : []));
      for (let i = 0; i === 0 || i < events.length; i += MAX_EVENTS) {
        deps.send(
          JSON.stringify({ visit: mine[0].visit, events: events.slice(i, i + MAX_EVENTS) }),
        );
      }
    }
  }

  function push(visit: Visit, event: InsightEvent | null): void {
    if (queue.length >= MAX_WAITING) return;
    queue.push({ visit, event });
    persist();
    if (!held) cancelSend ??= deps.timer(flush, SEND_DELAY_MS);
  }

  function readRecord(): VisitRecord | null {
    try {
      const raw = JSON.parse(session.get(VISIT_KEY) ?? "null") as VisitRecord | null;
      const visit = cleanVisit(raw?.visit);
      return raw && visit
        ? {
            visit,
            lastAt: Number(raw.lastAt),
            wanted: raw.wanted === true,
            designed: raw.designed === true,
          }
        : null;
    } catch {
      return null;
    }
  }

  const save = (record: VisitRecord): void => session.set(VISIT_KEY, JSON.stringify(record));

  function visitorId(): string {
    const stored = local.get(VISITOR_KEY);
    if (stored) return stored;
    const id = uuid();
    local.set(VISITOR_KEY, id);
    return id;
  }

  /** The running visit, or a new one after 30 quiet minutes. */
  function current(): VisitRecord | null {
    if (off()) return null;
    const now = deps.now();
    const existing = readRecord();
    const page = deps.page();
    const referrer = firstPage ? page.referrer : "";
    firstPage = false;
    if (existing && now - existing.lastAt <= VISIT_IDLE_MS) {
      existing.lastAt = now;
      save(existing);
      return existing;
    }
    const visit = cleanVisit({
      id: uuid(),
      visitorId: visitorId(),
      ...sourceFor({ ...page, referrer }),
      landing: landingFor(page.pathname),
      isApp: page.isApp,
      slug: slugFor(page.pathname),
    });
    if (!visit) return null;
    const record = { visit, lastAt: now, wanted: false, designed: false };
    save(record);
    push(visit, null);
    return record;
  }

  function add(record: VisitRecord, name: EventName, props: Props): void {
    const at = new Date(deps.now()).toISOString();
    const event = cleanEvent({ id: uuid(), name, at, props });
    if (!event) return;
    if (name === "design_chosen") {
      record.designed = true;
      save(record);
    }
    push(record.visit, event);
    if (queue.length >= MAX_EVENTS) flush();
  }

  /** `/me` said this account is not an admin. */
  function release(): void {
    if (!held) return;
    held = false;
    persist();
    if (queue.length) cancelSend = deps.timer(flush, SEND_DELAY_MS);
  }

  function hold(): void {
    if (held || off()) return;
    held = true;
    cancelSend?.();
    cancelSend = null;
    persist();
  }

  /** Signed out before `/me` answered: it may be an admin, so what is waiting is dropped. */
  function signedOut(): void {
    if (!held) return;
    held = false;
    clear();
  }

  // Pick up what an earlier load could not send. Previews and localhost leave it alone.
  if (deps.enabled()) {
    const stored = readQueue(session);
    const signedIn = deps.hasSession();
    held = signedIn;
    queue = off() || (stored.held && !signedIn) ? [] : stored.items;
    persist();
    if (!held && queue.length) cancelSend = deps.timer(flush, SEND_DELAY_MS);
  }

  return {
    flush,
    hold,
    release,
    signedOut,
    touch(): void {
      current();
    },
    /** Undefined while held, as this may turn out to be an admin. */
    visitId(): string | undefined {
      const record = current();
      return held ? undefined : record?.visit.id;
    },
    track(name: EventName, props: Props = {}): void {
      const record = current();
      if (record) add(record, name, props);
    },
    /** Once per visit. */
    makerWanted(): void {
      const record = current();
      if (!record || record.wanted) return;
      record.wanted = true;
      save(record);
      add(record, "maker_wanted", {});
    },
    /** The design of a draft brought back at the details step; not if one is already counted. */
    designRestored(props: Props): void {
      const record = current();
      if (record && !record.designed) add(record, "design_chosen", props);
    },
    /** This is an admin's browser: never count it again. Signing out does not undo this. */
    optOut(): void {
      local.set(NO_INSIGHTS_KEY, "1");
      held = false;
      clear();
    },
  };
}

export type Tracker = ReturnType<typeof createTracker>;
