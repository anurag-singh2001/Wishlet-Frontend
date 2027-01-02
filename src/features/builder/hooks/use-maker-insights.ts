import { useCallback, useEffect, useRef, type FormEvent } from "react";
import { insights } from "@/lib/insights";
import type { EventName, Props } from "@/lib/insights/contract";
import { DEFAULT_KEEP } from "@/features/keep/lib/keep-for";
import { changedChoices } from "../lib/changed-choices";
import { wishTheme } from "../lib/custom-wish";
import { suggestionsFor } from "../lib/message-suggestions";
import type { BuilderState } from "../types";

const NOT_TYPING = ["file", "checkbox", "radio", "range", "date"];

interface MakerInsights {
  designChosen: () => void;
  /** The details step is showing a draft that was brought back. */
  designRestored: () => void;
  /** Any input in step 3; only the first one counts. */
  typed: (e: FormEvent) => void;
  /** Back from step 3, however it was asked for. */
  detailsBack: () => void;
  wordsDone: () => void;
  reset: () => void;
}

/** The steps of the maker. Only ids and flags are sent, never anything typed. */
export function useMakerInsights(state: BuilderState): MakerInsights {
  const opened = useRef(false);
  const started = useRef(false);
  /** Design counted for a restored draft, so picking the same one again is not counted. */
  const restoredPick = useRef("");
  const { occasion, templateId } = state;

  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    insights.track("maker_opened");
  }, []);

  const track = useCallback(
    (name: EventName, extra: Props = {}): void => {
      insights.track(name, { occasion, templateId, ...extra });
    },
    [occasion, templateId],
  );

  const pick = `${occasion}|${templateId}`;
  const designRestored = useCallback((): void => {
    if (!occasion || !templateId) return;
    restoredPick.current ||= pick;
    insights.designRestored({ occasion, templateId });
  }, [occasion, templateId, pick]);

  return {
    designRestored,
    designChosen: () => {
      if (restoredPick.current === pick) return;
      restoredPick.current = "";
      track("design_chosen");
    },
    typed: (e) => {
      const field = e.target as HTMLInputElement;
      if (started.current || NOT_TYPING.includes(field.type)) return;
      started.current = true;
      track("words_started");
    },
    detailsBack: () => track("details_back"),
    wordsDone: () => {
      const ideas = suggestionsFor(occasion, state.theme?.occasionName);
      // The state's own theme: the safe one drops `baseLook`.
      const theme = wishTheme(state) && state.theme;
      track("words_done", {
        ...(theme && { changed: changedChoices(theme) }),
        suggested: ideas.some((s) => s.text === state.message),
        // The choice only, never the date.
        keep: (state.keep ?? DEFAULT_KEEP).choice,
      });
    },
    reset: () => {
      started.current = false;
      restoredPick.current = "";
    },
  };
}
