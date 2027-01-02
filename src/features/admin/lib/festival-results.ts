import type { FestivalResult } from "../report-types";
import { hourLabel, shortDay } from "./dates";
import { formatCount, shareText } from "./numbers";

export interface ResultText {
  wishes: string;
  finished: string;
  reacted: string;
  busiest: string;
}

export type ReportLoad = "loading" | "failed" | "ready";

/** Either a sentence to show instead of the numbers, or the numbers with an optional note. */
export type ResultView =
  { message: string } | { message: null; text: ResultText; note: string | null };

const NONE = "No data";

const share = (count: number | null, total: number | null): string =>
  count === null || total === null ? NONE : shareText(count, total);

function text(result: FestivalResult): ResultText {
  const { wishes, finished, chosen, reacted, opened, busiest } = result;
  if (result.counted === "none") {
    return { wishes: NONE, finished: NONE, reacted: NONE, busiest: NONE };
  }
  return {
    wishes: wishes === null ? NONE : formatCount(wishes),
    finished: share(finished, chosen),
    reacted: share(reacted, opened),
    busiest: busiest ? `${shortDay(busiest.date)}, ${hourLabel(busiest.hour)}` : "None yet",
  };
}

function note(result: FestivalResult): string | null {
  if (result.counted === "part") return "Counting began during this festival.";
  if (result.counted !== "none") return null;
  return result.status === "ended" ? "Ended before counting began." : "Nothing counted yet.";
}

/** `dates` are the saved ones, which the report was counted with. */
export function resultView(
  result: FestivalResult | undefined,
  dates: { startsAt: string | null; endsAt: string | null },
  load: ReportLoad,
): ResultView {
  const saved = result ?? dates;
  if (!saved.startsAt && !saved.endsAt) {
    return { message: "No dates yet, so there are no results." };
  }
  if (load === "loading") return { message: "Loading results..." };
  if (load === "failed" || !result) return { message: "Results couldn't load." };
  return { message: null, text: text(result), note: note(result) };
}
