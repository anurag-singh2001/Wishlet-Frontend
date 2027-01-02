import type { CatalogOccasion } from "@/features/admin/types";
import type { FestivalResult } from "@/features/admin/report-types";
import { dateOnly } from "@/features/admin/lib/catalog";
import { DEPTH, ratio, reached, within } from "./count";
import type { MockVisit } from "./types";

function busiest(made: MockVisit[]): FestivalResult["busiest"] {
  const hours = new Map<string, number>();
  for (const v of made) {
    const key = `${v.date} ${v.hour}`;
    hours.set(key, (hours.get(key) ?? 0) + 1);
  }
  const top = [...hours].sort((a, b) => b[1] - a[1])[0];
  if (!top) return null;
  const [date, hour] = top[0].split(" ");
  return { date, hour: Number(hour), wishes: top[1] };
}

const NOT_COUNTED = {
  wishes: null,
  chosen: null,
  finished: null,
  finishedShare: null,
  opened: null,
  reacted: null,
  reactedShare: null,
  busiest: null,
};

/** Each festival inside its own dates; the asked range does not narrow them. */
export function festivals(
  all: MockVisit[],
  occasions: CatalogOccasion[],
  countingSince: string | null,
): FestivalResult[] {
  return occasions
    .filter((o) => o.kind === "festival")
    .map(({ id, label, startsAt, endsAt, status }) => {
      const start = dateOnly(startsAt) || "0000-01-01";
      const end = dateOnly(endsAt) || "9999-12-31";
      const counted =
        countingSince === null || end < countingSince
          ? "none"
          : start < countingSince
            ? "part"
            : "all";
      const base = { id, label, startsAt, endsAt, status, counted } as const;
      if (counted === "none") return { ...base, ...NOT_COUNTED };
      const chosen = reached(within(all, start, end), DEPTH.design).filter(
        (v) => v.occasion === id,
      );
      const made = reached(chosen, DEPTH.made);
      const opened = reached(made, DEPTH.opened).length;
      const reacted = made.filter((v) => v.reacted).length;
      return {
        ...base,
        wishes: made.length,
        chosen: chosen.length,
        finished: made.length,
        finishedShare: ratio(made.length, chosen.length),
        opened,
        reacted,
        reactedShare: ratio(reacted, opened),
        busiest: busiest(made),
      };
    });
}
