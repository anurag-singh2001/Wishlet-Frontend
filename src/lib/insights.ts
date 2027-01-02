/**
 * Visit and step counting, sent to our own `/api/e`. Every call is safe anywhere: it cannot
 * throw, block the page, or do anything on the server.
 */
import { Capacitor } from "@capacitor/core";
import { getSession } from "./auth-token";
import type { ProblemKind, Props, ShareMethod, EventName } from "./insights/contract";
import { createTracker, type Tracker } from "./insights/tracker";

const ENDPOINT = "/api/e";
const LOCAL_HOST =
  /^(localhost|127\.|0\.0\.0\.0|\[::1\]|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)|\.localhost$/;

function send(body: string): void {
  try {
    if (navigator.sendBeacon?.(ENDPOINT, body)) return;
  } catch {
    // fall back to fetch
  }
  try {
    void fetch(ENDPOINT, { method: "POST", body, keepalive: true }).catch(() => undefined);
  } catch {
    // counting is never worth an error
  }
}

function enabled(): boolean {
  if (window.self !== window.top || window.location.pathname === "/preview") return false;
  return (
    process.env.NEXT_PUBLIC_INSIGHTS_LOCAL === "1" || !LOCAL_HOST.test(window.location.hostname)
  );
}

let tracker: Tracker | null = null;

function run<T>(action: (t: Tracker) => T): T | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    tracker ??= createTracker({
      local: () => window.localStorage,
      session: () => window.sessionStorage,
      now: () => Date.now(),
      page: () => ({
        pathname: window.location.pathname,
        search: window.location.search,
        origin: window.location.origin,
        referrer: document.referrer,
        userAgent: navigator.userAgent,
        isApp: Capacitor.isNativePlatform() || navigator.userAgent.includes("WishletApp"),
      }),
      send,
      timer: (fn, ms) => {
        const id = window.setTimeout(() => run(fn), ms);
        return () => window.clearTimeout(id);
      },
      enabled,
      hasSession: () => getSession() !== null,
    });
    return action(tracker);
  } catch {
    return undefined;
  }
}

export const insights = {
  touch: (): void => run((t) => t.touch()),
  flush: (): void => run((t) => t.flush()),
  hold: (): void => run((t) => t.hold()),
  release: (): void => run((t) => t.release()),
  signedOut: (): void => run((t) => t.signedOut()),
  optOut: (): void => run((t) => t.optOut()),
  makerWanted: (): void => run((t) => t.makerWanted()),
  designRestored: (props: Props): void => run((t) => t.designRestored(props)),
  track: (name: EventName, props?: Props): void => run((t) => t.track(name, props)),
  shared: (method: ShareMethod): void => run((t) => t.track("wish_shared", { method })),
  problem: (kind: ProblemKind): void => run((t) => t.track("problem", { kind })),
  /** For the body of create, view and react; undefined when this browser is not counted. */
  visitId: (): string | undefined => run((t) => t.visitId()),
};
