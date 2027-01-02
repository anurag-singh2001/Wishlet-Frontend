import type { CatalogOccasion } from "../types";
import { dateOnly } from "./catalog";
import { addDays, daysBetween } from "./dates";

export type RangeKey = "7" | "30" | "90" | "festival";

export const MAX_RANGE_DAYS = 400;
const DEFAULT_KEY: RangeKey = "30";

export interface FestivalSpan {
  id: string;
  label: string;
  from: string;
  to: string;
}

export interface Range {
  key: RangeKey;
  from: string;
  to: string;
  days: number;
  label: string;
}

export function parseRange(value: string | null | undefined): RangeKey {
  return value === "7" || value === "90" || value === "festival" ? value : DEFAULT_KEY;
}

/** The live festival's own dates up to today; null when none is live or it has no start. */
export function liveFestival(occasions: CatalogOccasion[], today: string): FestivalSpan | null {
  const live = occasions
    .filter((o) => o.kind === "festival" && o.status === "live" && o.startsAt)
    .filter((o) => dateOnly(o.startsAt) <= today)
    .sort(
      (a, b) =>
        Number(b.festiveLook) - Number(a.festiveLook) ||
        dateOnly(b.startsAt).localeCompare(dateOnly(a.startsAt)),
    );
  const found = live[0];
  if (!found) return null;
  const start = dateOnly(found.startsAt);
  const end = dateOnly(found.endsAt);
  const to = end && end < today ? end : today;
  const earliest = addDays(to, 1 - MAX_RANGE_DAYS);
  const from = start > earliest ? start : earliest;
  return from <= to ? { id: found.id, label: found.label, from, to } : null;
}

/** `festival` without a live festival falls back to 30 days. */
export function resolveRange(key: RangeKey, festival: FestivalSpan | null, today: string): Range {
  if (key === "festival" && festival) {
    const { from, to, label } = festival;
    return { key, from, to, days: daysBetween(from, to) + 1, label };
  }
  const days = key === "7" ? 7 : key === "90" ? 90 : 30;
  const used: RangeKey = key === "festival" ? DEFAULT_KEY : key;
  return { key: used, from: addDays(today, 1 - days), to: today, days, label: `${days} days` };
}

export function comparedWith(days: number): string {
  return days === 1 ? "compared with the day before" : `compared with the ${days} days before`;
}

/** An admin link that keeps the chosen range. */
export function adminHref(path: string, key: RangeKey): string {
  return key === DEFAULT_KEY ? path : `${path}?range=${key}`;
}
