import { useState } from "react";
import { CUSTOM_OCCASION, type CustomTheme } from "@/features/templates/custom/theme";
import { newCustomTheme } from "../lib/custom-wish";
import type { BuilderState } from "../types";

type TextField = "occasionName" | "title";

const MISSING: Record<TextField, string> = {
  occasionName: "Tell us what you're celebrating",
  title: "Add a heading for the card",
};

interface UseCustomWishOptions {
  state: BuilderState;
  update: (updates: Partial<BuilderState>) => void;
  onSelect: (occasion: string) => void;
  /** The link asked for "Make your own", and it is switched on. */
  requested: boolean;
}

interface CustomWish {
  active: boolean;
  theme: CustomTheme;
  setTheme: (theme: CustomTheme) => void;
  /** Raised each time the preview should play the opening. */
  playId: number;
  playOpening: () => void;
  errors: Partial<Record<TextField, string>>;
  /** Raised each time Next finds the heading empty. */
  titleMissed: number;
  /** True when the field is filled in, or the wish is not a custom one. Otherwise shows an error. */
  check: (field: TextField) => boolean;
}

/** Everything "Make your own" adds to the builder. */
export function useCustomWish({
  state,
  update,
  onSelect,
  requested,
}: UseCustomWishOptions): CustomWish {
  const active = state.occasion === CUSTOM_OCCASION;
  const [fresh] = useState(newCustomTheme);
  const theme = state.theme ?? fresh;
  const [missing, setMissing] = useState<TextField | null>(null);
  const [handled, setHandled] = useState(false);
  const [playId, setPlayId] = useState(0);
  const [titleMissed, setTitleMissed] = useState(0);

  // The site config arrives after the first render, so the link is followed once it is here.
  if (requested && !handled) {
    setHandled(true);
    if (!state.occasion) onSelect(CUSTOM_OCCASION);
  }

  return {
    active,
    theme,
    setTheme: (next) => update({ theme: next }),
    playId,
    playOpening: () => setPlayId((id) => id + 1),
    titleMissed,
    errors: missing && !theme[missing].trim() ? { [missing]: MISSING[missing] } : {},
    check: (field) => {
      const ok = !active || theme[field].trim() !== "";
      setMissing(ok ? null : field);
      if (!ok && field === "title") setTitleMissed((n) => n + 1);
      return ok;
    },
  };
}
