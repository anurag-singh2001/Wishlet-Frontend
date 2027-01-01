/** Helpers for `/api/e`. Nothing here logs a body. */
import { cleanEvent, cleanVisit, MAX_EVENTS, type Batch, type Visit } from "./contract";

export const MAX_BODY_BYTES = 16 * 1024;
/** Two attempts and the pause between them stay inside the route's `maxDuration`. */
export const TIMEOUT_MS = 60_000;
export const RETRY_DELAY_MS = 5_000;

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

export interface ForwardBatch extends Batch {
  visit: Visit & { country: string; region: string; device: string };
}

export function sameOrigin(headers: Headers): boolean {
  const site = headers.get("sec-fetch-site");
  const origin = headers.get("origin");
  if (site && site !== "same-origin") return false;
  if (!origin) return site === "same-origin";
  try {
    return new URL(origin).host === (headers.get("x-forwarded-host") ?? headers.get("host"));
  } catch {
    return false;
  }
}

export function isBot(userAgent: string): boolean {
  return (
    !userAgent ||
    /(?<!cu)bot|crawl|spider|slurp|headless|lighthouse|facebookexternalhit/i.test(userAgent)
  );
}

export function deviceFor(userAgent: string): string {
  if (/Android/i.test(userAgent)) return "android";
  if (/iPhone|iPad|iPod/.test(userAgent)) return "iphone";
  return /Windows|Macintosh|Linux|CrOS/.test(userAgent) ? "desktop" : "other";
}

/** The body as text, or null once it passes the limit, whatever Content-Length claims. */
export async function readLimited(request: Request): Promise<string | null> {
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) return null;
  const reader = request.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}

/** The payload rebuilt from known fields, with bad events dropped; null if unusable. */
export function buildBatch(body: unknown, headers: Headers): ForwardBatch | null {
  const { visit, events } = (body ?? {}) as { visit?: unknown; events?: unknown };
  const clean = cleanVisit(visit);
  if (!clean || !Array.isArray(events)) return null;
  const country = headers.get("x-vercel-ip-country") ?? "";
  const region = headers.get("x-vercel-ip-country-region") ?? "";
  return {
    visit: {
      ...clean,
      country: /^[A-Z]{2}$/.test(country) ? country : "",
      region: /^[A-Z0-9]{1,3}$/.test(region) ? region : "",
      device: deviceFor(headers.get("user-agent") ?? ""),
    },
    events: events
      .slice(0, MAX_EVENTS)
      .map(cleanEvent)
      .filter((e) => e !== null),
  };
}

async function shouldRetry(res: Response): Promise<boolean> {
  if (res.status < 500) return false;
  if (res.status !== 503) return true;
  const body = (await res.json().catch(() => null)) as { error?: string; code?: string } | null;
  return ![body?.error, body?.code].includes("RECORDING_OFF");
}

/** One retry for a sleeping or failing backend; refusals are final. */
export async function forwardBatch(
  url: string,
  key: string,
  batch: ForwardBatch,
  request: typeof fetch = fetch,
  wait: (ms: number) => Promise<void> = sleep,
): Promise<void> {
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt > 0) await wait(RETRY_DELAY_MS);
    try {
      const res = await request(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Events-Key": key },
        body: JSON.stringify(batch),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!(await shouldRetry(res))) return;
    } catch {
      // timeout or network error
    }
  }
}
