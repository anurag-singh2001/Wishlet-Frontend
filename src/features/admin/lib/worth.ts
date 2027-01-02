import type { DesignRow, JourneyReport, SourceRow, StepName } from "../report-types";
import { formatCount, percent } from "./numbers";
import { sourceNoun } from "./labels";

/** Every group named in a line needs at least this many. */
export const MIN_GROUP = 30;
const SOURCE_GAP = 0.15;
const LOW_FINISH = 0.6;

export interface WorthLine {
  title: string;
  body: string;
  path: "/admin/journey" | "/admin/sources" | "/admin/likes";
  link: string;
}

const STEP_TITLES: Partial<Record<StepName, string>> = {
  maker_opened: "Signing in loses the most visits",
  design_chosen: "Choosing a design loses the most visits",
  words_done: "Writing the words loses the most visits",
  wish_created: "The last button loses the most visits",
  wish_shared: "Sending the wish loses the most visits",
  wish_opened: "Most are lost between sending and opening",
};

function stepLine(steps: JourneyReport["steps"]): WorthLine | null {
  let worst: { step: StepName; lost: number; from: number } | null = null;
  for (let i = 1; i < steps.length; i++) {
    const from = steps[i - 1].visits;
    const lost = from - steps[i].visits;
    if (lost > (worst?.lost ?? 0)) worst = { step: steps[i].step, lost, from };
  }
  if (!worst || worst.from < MIN_GROUP) return null;
  return {
    title: STEP_TITLES[worst.step] ?? "This step loses the most visits",
    body: `${formatCount(worst.lost)} of ${formatCount(worst.from)} visits leave at that step.`,
    path: "/admin/journey",
    link: "See where people stop",
  };
}

/** People who came by a wish came to read it, so they are not compared with the others. */
function sourceLine(sources: SourceRow[]): WorthLine | null {
  const groups = sources
    .filter((s) => s.source !== "wish" && s.visitors >= MIN_GROUP)
    .map((s) => ({ ...s, rate: s.made / s.visitors }))
    .sort((a, b) => b.rate - a.rate);
  const high = groups[0];
  const low = groups[groups.length - 1];
  // The small allowance keeps an exact 15 point gap from being lost to rounding.
  if (!high || !low || high.rate - low.rate < SOURCE_GAP - 1e-9) return null;
  return {
    title: `${sourceNoun(high.source)} visitors finish a wish more often than ${sourceNoun(low.source)} visitors`,
    body: `${percent(high.made, high.visitors)} make a wish, against ${percent(low.made, low.visitors)}.`,
    path: "/admin/sources",
    link: "See where people come from",
  };
}

function designLine(designs: DesignRow[], name: (id: string) => string): WorthLine | null {
  const low = designs
    .filter((d) => d.chosen >= MIN_GROUP && d.finished / d.chosen < LOW_FINISH)
    .sort((a, b) => a.finished / a.chosen - b.finished / b.chosen)[0];
  if (!low) return null;
  return {
    title: `${name(low.templateId)} is picked, then dropped`,
    body: `Only ${percent(low.finished, low.chosen)} of visits that pick it finish.`,
    path: "/admin/likes",
    link: "See what people like",
  };
}

/** At most three lines, by fixed rules. */
export function worthALook(
  steps: JourneyReport["steps"],
  sources: SourceRow[],
  designs: DesignRow[],
  designName: (id: string) => string,
): WorthLine[] {
  return [stepLine(steps), sourceLine(sources), designLine(designs, designName)].filter(
    (line): line is WorthLine => line !== null,
  );
}
