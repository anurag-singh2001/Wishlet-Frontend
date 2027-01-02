import { longDay } from "./dates";

/** The item an arrow, Home or End key moves to; null for any other key. */
export function nextIndex(key: string, index: number, count: number, columns = 0): number | null {
  const moves: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: columns ? -columns : 1,
    ArrowDown: columns ? columns : -1,
    Home: -count,
    End: count,
  };
  if (!(key in moves)) return null;
  const next = index + moves[key];
  // In a grid, an up or down move past the edge stays put.
  if (columns && (key === "ArrowUp" || key === "ArrowDown") && (next < 0 || next >= count)) {
    return index;
  }
  return Math.min(count - 1, Math.max(0, next));
}

/** Which of `count` equal columns a point falls in. */
export function indexAt(offset: number, width: number, count: number): number {
  if (width <= 0 || count <= 0) return 0;
  return Math.min(count - 1, Math.max(0, Math.floor((offset / width) * count)));
}

/** A day before counting began has no number, which is not the same as zero. */
export function isCounted(date: string, countingSince: string | null): boolean {
  return countingSince !== null && date >= countingSince;
}

/** "in 30 days", or only the days that were counted and since when. */
export function periodPhrase(dates: string[], countingSince: string | null): string {
  const counted = dates.filter((d) => isCounted(d, countingSince)).length;
  const days = `${counted} ${counted === 1 ? "day" : "days"}`;
  if (counted === dates.length || countingSince === null) return `in ${days}`;
  return `in ${days} counted, since ${longDay(countingSince)}`;
}

/** Shade 0 (none) to 5 (the most). */
export function heatLevel(value: number, max: number): number {
  return value > 0 && max > 0 ? Math.max(1, Math.ceil((value / max) * 5)) : 0;
}
