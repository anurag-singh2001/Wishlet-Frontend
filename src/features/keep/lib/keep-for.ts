/** How long a wish stays: the chips, their dates and their wording. */
export const KEEP_CHOICES = ["1", "7", "30", "date"] as const;
export type KeepChoice = (typeof KEEP_CHOICES)[number];

export interface KeepSelection {
  choice: KeepChoice;
  /** "YYYY-MM-DD" in the user's time zone; empty until picked. */
  date: string;
}

/** What the API takes. */
export type KeepFor = { days: 1 | 7 | 30 } | { until: string };

export const DEFAULT_KEEP: KeepSelection = { choice: "7", date: "" };
export const MAX_DAYS = 90;
const DAY_MS = 86_400_000;

const pad = (n: number): string => String(n).padStart(2, "0");

export function localDate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** First and last day that can be picked, from local date parts (months and DST included). */
export function dateLimits(now: number): { min: string; max: string } {
  const today = new Date(now);
  const plus = (days: number): string =>
    localDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() + days, 12));
  return { min: plus(1), max: plus(MAX_DAYS) };
}

/** The last moment of that day here; null for anything that is not a real date. */
export function endOfDay(date: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return null;
  const [, y, m, d] = match.map(Number);
  const end = new Date(y, m - 1, d, 23, 59, 59, 999);
  return localDate(end) === date ? end : null;
}

export function isPickable(date: string, now: number): boolean {
  const { min, max } = dateLimits(now);
  return endOfDay(date) !== null && date >= min && date <= max;
}

/** For a saved choice: a date that has passed or is too far ahead becomes 7 days. */
export function normalizeKeep(value: unknown, now: number): KeepSelection | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const { choice, date } = value as Record<string, unknown>;
  const known = KEEP_CHOICES.find((c) => c === choice);
  if (!known) return undefined;
  const picked = typeof date === "string" ? date : "";
  if (picked && !isPickable(picked, now)) {
    return known === "date" ? DEFAULT_KEEP : { choice: known, date: "" };
  }
  return { choice: known, date: picked };
}

/** Why this choice cannot be sent, or empty. */
export function keepError({ choice, date }: KeepSelection, now: number): string {
  if (choice !== "date") return "";
  if (!date) return "Pick the last day it should open";
  return isPickable(date, now) ? "" : `Pick a day from tomorrow to ${MAX_DAYS} days ahead`;
}

/** When the wish would end. Only a guide: after saving, the server's `expiresAt` is shown. */
export function plannedEnd(keep: KeepSelection, now: number): Date | null {
  if (keepError(keep, now)) return null;
  return keep.choice === "date"
    ? endOfDay(keep.date)
    : new Date(now + Number(keep.choice) * DAY_MS);
}

export function toKeepFor(keep: KeepSelection, now: number): KeepFor | null {
  const end = plannedEnd(keep, now);
  if (!end) return null;
  if (keep.choice !== "date") return { days: Number(keep.choice) as 1 | 7 | 30 };
  // The server allows 90 days and one more; a clock change must not carry the last day past it.
  const latest = now + (MAX_DAYS + 1) * DAY_MS - 5 * 60_000;
  return { until: new Date(Math.min(end.getTime(), latest)).toISOString() };
}

/** "Friday 8 January, 3:20 PM", or "Fri 8 Jan, 3:20 PM" when short. */
export function formatEnd(end: Date, style: "long" | "short"): string {
  const part = (options: Intl.DateTimeFormatOptions): string =>
    new Intl.DateTimeFormat("en-GB", options).format(end);
  const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" })
    .format(end)
    .replace(/\u202f/g, " ");
  const weekday = part({ weekday: style });
  return `${weekday} ${end.getDate()} ${part({ month: style })}, ${time}`;
}

export function keepSentence(
  keep: KeepSelection,
  now: number,
  added: { photo?: boolean; voice?: boolean } = {},
): string {
  const error = keepError(keep, now);
  const end = plannedEnd(keep, now);
  if (!end) return `${error}.`;
  const media = [added.photo && "photo", added.voice && "voice message"].filter(Boolean);
  const also = media.length ? `, with its ${media.join(" and ")}` : "";
  return `Opens until ${formatEnd(end, "long")}. Then it is deleted${also}.`;
}

/** Arrow keys in the radio group; null for any other key. */
export function nextChoice(current: KeepChoice, key: string): KeepChoice | null {
  const step =
    key === "ArrowRight" || key === "ArrowDown"
      ? 1
      : key === "ArrowLeft" || key === "ArrowUp"
        ? -1
        : 0;
  if (!step) return null;
  const count = KEEP_CHOICES.length;
  return KEEP_CHOICES[(KEEP_CHOICES.indexOf(current) + step + count) % count];
}

const RANGE_REFUSED = "We couldn't keep it until that date. Pick an earlier day and try again.";

/** Plain words for the server refusing the date (a fast device clock on day 90); else null. */
export function keepRefusal(message: string): string | null {
  return message.includes("keepFor.until") || message === RANGE_REFUSED ? RANGE_REFUSED : null;
}

/** Whether the new end would be before the one the wish has now. */
export function isSooner(keep: KeepSelection, current: string, now: number): boolean {
  const end = plannedEnd(keep, now);
  const before = Date.parse(current);
  return end !== null && !Number.isNaN(before) && end.getTime() < before - 60_000;
}

/** What to tell someone whose change did not go through. */
export function keepFailure(error: unknown): string {
  const code = error instanceof Error ? error.message : "";
  if (code === "EXPIRED") return "This wish has already expired, so it can't be kept any longer.";
  if (code === "NOT_FOUND") return "This wish no longer exists.";
  if (code === "FORBIDDEN") return "You can't change this wish from this device.";
  return keepRefusal(code) ?? "We couldn't save that. Check your connection and try again.";
}
