/** Below this many, a percentage says too little to show. */
export const MIN_FOR_SHARE = 20;
export const TOO_FEW = "Too few to compare";
export const NONE_YET = "None yet";

export function formatCount(value: number): string {
  return Number.isFinite(value) ? value.toLocaleString("en-IN") : "0";
}

export function plural(count: number, one: string, many = `${one}s`): string {
  return `${formatCount(count)} ${count === 1 ? one : many}`;
}

/** 0 to 1 when there are enough to compare, otherwise null. */
export function fraction(count: number, total: number): number | null {
  if (!Number.isFinite(count) || !Number.isFinite(total) || total < MIN_FOR_SHARE) return null;
  return count / total;
}

export function percent(count: number, total: number): string | null {
  const value = fraction(count, total);
  return value === null ? null : `${Math.round(value * 100)}%`;
}

/** A percentage, the counts when there are too few, or that there is nothing yet. */
export function shareText(count: number, total: number): string {
  if (total <= 0) return NONE_YET;
  return percent(count, total) ?? `${formatCount(count)} of ${formatCount(total)}. ${TOO_FEW}`;
}

export interface Change {
  direction: "up" | "down" | "same" | "none";
  text: string;
}

const moved = (delta: number, amount: string): Change => {
  if (delta === 0) return { direction: "same", text: "Same as before" };
  return delta > 0
    ? { direction: "up", text: `Up ${amount}` }
    : { direction: "down", text: `Down ${amount}` };
};

/** Change of a count against the days before; null when those were not counted. */
export function countChange(current: number, previous: number | null): Change | null {
  if (previous === null) return null;
  if (previous < MIN_FOR_SHARE || current < MIN_FOR_SHARE) {
    return { direction: "none", text: `${formatCount(previous)} before. ${TOO_FEW}` };
  }
  const pct = Math.round(((current - previous) / previous) * 100);
  return moved(pct, `${formatCount(Math.abs(pct))}%`);
}

interface Counts {
  count: number;
  total: number;
}

/** Change of a share in percentage points; null when either side cannot be compared. */
export function shareChange(current: Counts, previous: Counts | null): Change | null {
  if (!previous) return null;
  const now = fraction(current.count, current.total);
  const before = fraction(previous.count, previous.total);
  if (now === null || before === null) return null;
  const points = Math.round(now * 100) - Math.round(before * 100);
  return moved(points, `${Math.abs(points)} ${Math.abs(points) === 1 ? "point" : "points"}`);
}
