import { addDays, daysBetween } from "@/features/admin/lib/dates";
import type { OverviewReport, SourceRow, SourcesReport } from "@/features/admin/report-types";
import { DEPTH, groupBy, ratio, reached, shareOf, visitors, within } from "./count";
import type { MockVisit } from "./types";

type Body<T> = Omit<T, "from" | "to" | "countingSince">;

function sourceRow(source: string, visits: MockVisit[]): SourceRow {
  const total = visitors(visits);
  const made = visitors(reached(visits, DEPTH.made));
  const started = visitors(reached(visits, DEPTH.maker));
  return { source, visitors: total, started, made, madeShare: ratio(made, total) };
}

const largest = <T extends SourceRow>(rows: T[]): T[] =>
  rows.sort((a, b) => b.visitors - a.visitors);

export function sources(all: MockVisit[], from: string, to: string): Body<SourcesReport> {
  const visits = within(all, from, to);
  const place = new Map(
    groupBy(visits, (v) => v.region).map(([region, group]) => [region, visitors(group)]),
  );
  const device = (id: MockVisit["device"]): number =>
    visitors(visits.filter((v) => v.device === id));
  return {
    sources: largest(groupBy(visits, (v) => v.source).map(([s, group]) => sourceRow(s, group))),
    campaigns: largest(
      groupBy(
        visits.filter((v) => v.campaign),
        (v) => `${v.campaign}|${v.source}`,
      ).map(([, group]) => ({
        campaign: group[0].campaign,
        ...sourceRow(group[0].source, group),
      })),
    ),
    places: {
      states: [...place]
        .filter(([region]) => region.startsWith("IN:") && region !== "IN:")
        .map(([region, count]) => ({ region: region.slice(3), visitors: count }))
        .sort((a, b) => b.visitors - a.visitors),
      unknownState: place.get("IN:") ?? 0,
      outsideIndia: place.get("outside") ?? 0,
      unknown: place.get("unknown") ?? 0,
    },
    devices: {
      android: device("android"),
      iphone: device("iphone"),
      desktop: device("desktop"),
      other: device("other"),
    },
  };
}

function totals(visits: MockVisit[]) {
  const made = reached(visits, DEPTH.made);
  const fromWish = visits.filter((v) => v.source === "wish");
  return {
    visitors: visitors(visits),
    wishes: made.length,
    wishesOpened: shareOf(reached(made, DEPTH.opened).length, made.length),
    madeAfterWish: shareOf(visitors(reached(fromWish, DEPTH.made)), visitors(fromWish)),
  };
}

export function overview(
  all: MockVisit[],
  from: string,
  to: string,
  countingSince: string | null,
): Body<OverviewReport> {
  const days = daysBetween(from, to) + 1;
  const previous = { from: addDays(from, -days), to: addDays(from, -1) };
  const now = totals(within(all, from, to));
  const comparable = countingSince !== null && previous.from > countingSince;
  const before = comparable ? totals(within(all, previous.from, previous.to)) : null;
  return {
    previous,
    visitors: { current: now.visitors, previous: before?.visitors ?? null },
    wishes: { current: now.wishes, previous: before?.wishes ?? null },
    wishesOpened: { current: now.wishesOpened, previous: before?.wishesOpened ?? null },
    madeAfterWish: { current: now.madeAfterWish, previous: before?.madeAfterWish ?? null },
    perDay: Array.from({ length: days }, (_, i) => {
      const date = addDays(from, i);
      const day = within(all, date, date);
      return { date, visitors: visitors(day), wishes: reached(day, DEPTH.made).length };
    }),
  };
}
