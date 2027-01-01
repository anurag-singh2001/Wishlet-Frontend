import { useCallback, useEffect, useRef, useState } from "react";
import { markStep, planMount, planPop, readStepEntry } from "../lib/step-history";
import type { BuilderState, BuilderStep } from "../types";

const BUILDER_PATH = "/build";

interface StepHistoryOptions {
  initialStep: BuilderStep;
  state: BuilderState;
  /** The visitor went back from the details step. */
  onLeaveDetails: () => void;
}

export interface StepHistory {
  step: BuilderStep;
  advance: (to: BuilderStep) => void;
  back: () => void;
  /** The wish is made: drop the steps from history, so Back leaves the builder. */
  finish: () => void;
  restart: () => void;
}

/**
 * Keeps the builder's steps in the browser history, so the browser's Back, the phone's Back and
 * the on-screen arrow all do the same. Next.js follows `pushState` and `replaceState` as long as
 * its own fields in `history.state` are kept, which `markStep` does.
 */
export function useStepHistory(options: StepHistoryOptions): StepHistory {
  const [step, setStep] = useState(options.initialStep);
  const latest = useRef(options);
  const current = useRef(options.initialStep);
  const run = useRef("");
  const created = useRef(false);
  const synced = useRef(false);
  const goingBack = useRef(false);

  useEffect(() => {
    latest.current = options;
  });

  const show = useCallback((next: BuilderStep): void => {
    current.current = next;
    setStep(next);
  }, []);

  const write = useCallback((mode: "push" | "replace", to: BuilderStep): void => {
    const marked = markStep(window.history.state, { step: to, run: run.current });
    if (mode === "push") window.history.pushState(marked, "");
    else window.history.replaceState(marked, "");
  }, []);

  useEffect(() => {
    if (synced.current) return;
    synced.current = true;
    const entry = readStepEntry(window.history.state);
    run.current = entry?.run ?? Date.now().toString(36);
    const plan = planMount(entry, latest.current.initialStep, latest.current.state);
    if (plan.replace) write("replace", plan.replace);
    plan.push.forEach((to) => write("push", to));
    if (plan.correct) window.history.go(plan.correct);
    show(plan.step);
  }, [show, write]);

  useEffect(() => {
    const onPop = (): void => {
      goingBack.current = false;
      const plan = planPop({
        entry: readStepEntry(window.history.state),
        run: run.current,
        current: current.current,
        state: latest.current.state,
        onBuilder: window.location.pathname === BUILDER_PATH,
        created: created.current,
      });
      if (plan.type === "skip") return window.history.back();
      if (plan.type === "stay") return;
      if (plan.leftDetails) latest.current.onLeaveDetails();
      show(plan.step);
      if (plan.correct) window.history.go(plan.correct);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [show]);

  const advance = useCallback(
    (to: BuilderStep): void => {
      const from = current.current;
      if (to === from) return;
      if (readStepEntry(window.history.state)?.step !== from) write("replace", from);
      write("push", to);
      show(to);
    },
    [show, write],
  );

  const back = useCallback((): void => {
    const from = current.current;
    if (from === 1 || goingBack.current) return;
    if (readStepEntry(window.history.state)?.step === from) {
      goingBack.current = true;
      window.history.back();
      return;
    }
    if (from === 3) latest.current.onLeaveDetails();
    show((from - 1) as BuilderStep);
  }, [show]);

  const toFirstEntry = useCallback((): void => {
    const at = readStepEntry(window.history.state)?.step ?? 1;
    show(1);
    if (at > 1) window.history.go(1 - at);
  }, [show]);

  const finish = useCallback((): void => {
    created.current = true;
    toFirstEntry();
  }, [toFirstEntry]);

  const restart = useCallback((): void => {
    created.current = false;
    toFirstEntry();
  }, [toFirstEntry]);

  return { step, advance, back, finish, restart };
}
