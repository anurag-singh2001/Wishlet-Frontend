import { useCallback, useEffect, useRef, type FormEvent } from "react";
import { insights } from "@/lib/insights";
import type { EventName } from "@/lib/insights/contract";
import { suggestionsFor } from "../lib/message-suggestions";
import type { BuilderState } from "../types";

const NOT_TYPING = ["file", "checkbox", "radio", "range"];

interface MakerInsights {
  designChosen: () => void;
  /** Any input in step 3; only the first one counts. */
  typed: (e: FormEvent) => void;
  /** Back in step 3. */
  detailsBack: () => void;
  wordsDone: () => void;
  reset: () => void;
}

/** The steps of the maker. Only ids and flags are sent, never anything typed. */
export function useMakerInsights(state: BuilderState, onStepThree: boolean): MakerInsights {
  const opened = useRef(false);
  const started = useRef(false);
  const { occasion, templateId } = state;

  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    insights.track("maker_opened");
  }, []);

  const track = useCallback(
    (name: EventName, extra: Record<string, boolean> = {}): void => {
      insights.track(name, { occasion, templateId, ...extra });
    },
    [occasion, templateId],
  );

  // The phone's own back leaves `/build`; the on-screen arrow is handled by the caller.
  useEffect(() => {
    if (!onStepThree) return;
    const back = (): void => track("details_back");
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [onStepThree, track]);

  return {
    designChosen: () => track("design_chosen"),
    typed: (e) => {
      const field = e.target as HTMLInputElement;
      if (started.current || NOT_TYPING.includes(field.type)) return;
      started.current = true;
      track("words_started");
    },
    detailsBack: () => track("details_back"),
    wordsDone: () => {
      const ideas = suggestionsFor(occasion, state.theme?.occasionName);
      track("words_done", { suggested: ideas.some((s) => s.text === state.message) });
    },
    reset: () => {
      started.current = false;
    },
  };
}
