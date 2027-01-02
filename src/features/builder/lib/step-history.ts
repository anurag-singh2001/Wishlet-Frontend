import { CUSTOM_OCCASION } from "@/features/templates/custom/theme";
import type { BuilderState, BuilderStep } from "../types";

/** Fields added to `history.state`, next to what Next.js keeps there. */
const STEP_KEY = "wishletStep";
/** Which visit to the builder made the entry. */
const RUN_KEY = "wishletRun";

export interface StepEntry {
  step: BuilderStep;
  run: string;
}

export function readStepEntry(historyState: unknown): StepEntry | null {
  if (typeof historyState !== "object" || historyState === null) return null;
  const record = historyState as Record<string, unknown>;
  const step = record[STEP_KEY];
  const run = record[RUN_KEY];
  if ((step !== 1 && step !== 2 && step !== 3) || typeof run !== "string") return null;
  return { step, run };
}

export function markStep(historyState: unknown, entry: StepEntry): Record<string, unknown> {
  const base = typeof historyState === "object" ? historyState : null;
  return { ...base, [STEP_KEY]: entry.step, [RUN_KEY]: entry.run };
}

/** The furthest step, up to `wanted`, that the choices made so far allow. */
export function reachableStep(wanted: BuilderStep, state: BuilderState): BuilderStep {
  const custom = state.occasion === CUSTOM_OCCASION;
  if (!state.occasion || (custom && !state.theme?.occasionName.trim())) return 1;
  if (wanted === 3 && (!state.templateId || (custom && !state.theme?.title.trim()))) return 2;
  return wanted;
}

export type PopPlan =
  /** An entry left behind by an earlier visit: keep going back. */
  | { type: "skip" }
  | { type: "stay" }
  | {
      type: "show";
      step: BuilderStep;
      /** How far history still has to move to match `step`. */
      correct: number;
      leftDetails: boolean;
    };

interface PopInput {
  entry: StepEntry | null;
  run: string;
  current: BuilderStep;
  state: BuilderState;
  /** False once the browser has moved to another page. */
  onBuilder: boolean;
  /** The wish is made: the success screen stays whatever history does. */
  created: boolean;
}

export function planPop(input: PopInput): PopPlan {
  const { entry, run, current, state, onBuilder, created } = input;
  if (!onBuilder) {
    return current === 3 && !created
      ? { type: "show", step: current, correct: 0, leftDetails: true }
      : { type: "stay" };
  }
  if (entry && entry.run !== run) return { type: "skip" };
  if (created) return { type: "stay" };
  const wanted = entry?.step ?? 1;
  const step = reachableStep(wanted, state);
  return { type: "show", step, correct: step - wanted, leftDetails: current === 3 && step < 3 };
}

export interface MountPlan {
  step: BuilderStep;
  /** Mark the current entry with this step. Null: it is marked already. */
  replace: BuilderStep | null;
  /** Entries to add on top, so that Back walks down the steps. */
  push: BuilderStep[];
  correct: number;
}

export function planMount(
  entry: StepEntry | null,
  initial: BuilderStep,
  state: BuilderState,
): MountPlan {
  // A marked entry (refresh, or back from another page) already has its steps below it.
  if (entry) {
    const step = reachableStep(entry.step, state);
    return { step, replace: null, push: [], correct: step - entry.step };
  }
  const step = reachableStep(initial, state);
  const push = ([2, 3] as const).filter((s) => s <= step);
  return { step, replace: 1, push, correct: 0 };
}
