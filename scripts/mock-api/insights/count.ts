import type { Share } from "@/features/admin/report-types";
import type { MockVisit } from "./types";

export const DEPTH = { wanted: 1, maker: 2, design: 3, words: 4, made: 5, shared: 6, opened: 7 };

export const ratio = (count: number, total: number): number | null =>
  total === 0 ? null : count / total;

export const shareOf = (count: number, total: number): Share => ({
  count,
  total,
  share: ratio(count, total),
});

export const visitors = (visits: MockVisit[]): number => new Set(visits.map((v) => v.visitor)).size;

export function groupBy(
  visits: MockVisit[],
  key: (v: MockVisit) => string,
): [string, MockVisit[]][] {
  const groups = new Map<string, MockVisit[]>();
  for (const v of visits) groups.set(key(v), [...(groups.get(key(v)) ?? []), v]);
  return [...groups];
}

export const reached = (visits: MockVisit[], depth: number): MockVisit[] =>
  visits.filter((v) => v.depth >= depth);

export const within = (visits: MockVisit[], from: string, to: string): MockVisit[] =>
  visits.filter((v) => v.date >= from && v.date <= to);
