import type { JourneyReport, StepName } from "../report-types";
import { formatCount } from "./numbers";
import { STEP_LABELS } from "./labels";
import type { CountRow } from "./audience";
import { MIN_GROUP } from "./worth";

const NOTES: Record<StepName, (lost: string) => string> = {
  maker_wanted: () => "All visits that wanted to make one",
  maker_opened: (n) => `${n} left at sign-in`,
  design_chosen: (n) => `${n} left before choosing`,
  words_done: (n) => `${n} left while writing`,
  wish_created: (n) => `${n} left at the last button`,
  wish_shared: (n) => `${n} made it but did not send it`,
  wish_opened: (n) => `${n} were sent but not opened`,
};

export interface StepRow {
  step: StepName;
  label: string;
  visits: number;
  /** Visits lost since the step before. */
  lost: number;
  note: string;
  worst: boolean;
}

export function stepRows(steps: JourneyReport["steps"]): StepRow[] {
  const lost = steps.map((s, i) => (i ? Math.max(0, steps[i - 1].visits - s.visits) : 0));
  const most = Math.max(0, ...lost);
  const at = most > 0 ? lost.indexOf(most) : -1;
  // The same rule as "Worth a look": too few visits make no point.
  const worst = at > 0 && steps[at - 1].visits >= MIN_GROUP ? at : -1;
  return steps.map(({ step, visits }, i) => ({
    step,
    label: STEP_LABELS[step],
    visits,
    lost: lost[i],
    note: NOTES[step](formatCount(lost[i])) + (i === worst ? ". Most lost here" : ""),
    worst: i === worst,
  }));
}

/** What the visits that stopped while writing did last. */
export function writingRows(stopped: JourneyReport["stoppedWriting"]): CountRow[] {
  return [
    { label: "Did not type anything", value: stopped.nothingTyped },
    { label: "Typed, then stopped", value: stopped.typed },
    { label: "Typed, then pressed Back", value: stopped.pressedBack },
    { label: "Photo upload did not finish", value: stopped.photoUpload },
    { label: "Voice message not allowed by the phone", value: stopped.micBlocked },
  ]
    .filter((row) => row.value > 0)
    .sort((a, b) => b.value - a.value);
}
