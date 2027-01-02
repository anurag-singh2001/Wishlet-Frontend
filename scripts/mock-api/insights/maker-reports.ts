import type {
  DesignRow,
  JourneyReport,
  LikesReport,
  ProblemName,
  StepName,
} from "@/features/admin/report-types";
import { DEPTH, groupBy, ratio, reached, shareOf, visitors, within } from "./count";
import type { MockVisit, StopReason } from "./types";

type Body<T> = Omit<T, "from" | "to" | "countingSince">;

function designRow(templateId: string, visits: MockVisit[]): DesignRow {
  const chosen = reached(visits, DEPTH.design).length;
  const made = reached(visits, DEPTH.made).length;
  const opened = reached(visits, DEPTH.opened).length;
  const reacted = visits.filter((v) => v.reacted).length;
  return {
    templateId,
    occasion: visits[0].occasion,
    chosen,
    finished: made,
    finishedShare: ratio(made, chosen),
    made,
    opened,
    reacted,
    reactedShare: ratio(reacted, opened),
  };
}

export function likes(all: MockVisit[], from: string, to: string): Body<LikesReport> {
  const chosen = reached(within(all, from, to), DEPTH.design);
  const made = reached(chosen, DEPTH.made);
  const count = (test: (v: MockVisit) => boolean) => shareOf(made.filter(test).length, made.length);
  const times = Array.from({ length: 7 }, () => Array<number>(8).fill(0));
  for (const v of made) {
    // Monday first.
    const weekday = (new Date(`${v.date}T00:00:00Z`).getUTCDay() + 6) % 7;
    times[weekday][Math.floor(v.hour / 3)]++;
  }
  return {
    designs: groupBy(chosen, (v) => v.templateId)
      .map(([id, group]) => designRow(id, group))
      .sort((a, b) => b.made - a.made || b.chosen - a.chosen),
    occasions: groupBy(made, (v) => v.occasion)
      .map(([occasion, group]) => ({ occasion, wishes: group.length }))
      .sort((a, b) => b.wishes - a.wishes),
    extras: {
      wishes: made.length,
      photo: count((v) => v.photo),
      voice: count((v) => v.voice),
      sentToMany: count((v) => v.many),
      suggestedUnchanged: count((v) => v.suggested),
    },
    times,
  };
}

const STEPS: StepName[] = [
  "maker_wanted",
  "maker_opened",
  "design_chosen",
  "words_done",
  "wish_created",
  "wish_shared",
  "wish_opened",
];
const PROBLEMS: ProblemName[] = ["photo_upload", "mic_blocked", "create_failed", "opened_expired"];

export function journey(all: MockVisit[], from: string, to: string): Body<JourneyReport> {
  const visits = within(all, from, to);
  const stopped = (reason: StopReason): number => visits.filter((v) => v.stop === reason).length;
  return {
    steps: STEPS.map((step, i) => ({ step, visits: reached(visits, i + 1).length })),
    stoppedWriting: {
      total: visits.filter((v) => v.stop).length,
      nothingTyped: stopped("nothing_typed"),
      typed: stopped("typed"),
      pressedBack: stopped("pressed_back"),
      photoUpload: stopped("photo_upload"),
      micBlocked: stopped("mic_blocked"),
    },
    problems: PROBLEMS.map((kind) => {
      const hit = visits.filter((v) => v.problems.includes(kind));
      const times = hit.reduce((n, v) => n + v.problems.filter((p) => p === kind).length, 0);
      return { kind, times, people: visitors(hit) };
    }),
  };
}
