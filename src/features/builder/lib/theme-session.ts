import type { CustomTheme } from "@/features/templates/custom/theme";
import { EMPTY_HISTORY, recordChange, sealHistory, undoChange } from "./theme-history";

export interface ThemeSession {
  /** The theme as it is now, also when it was changed elsewhere. */
  sync: (theme: CustomTheme) => void;
  change: (patch: Partial<CustomTheme>, key: string | null, now: number) => CustomTheme;
  seal: () => void;
  /** The theme to go back to; null when there is none. */
  undo: () => CustomTheme | null;
  canUndo: () => boolean;
}

/**
 * Undo history together with the newest theme. A change and the end of its drag can arrive
 * before React renders again, so neither may read the theme of the last render.
 */
export function createThemeSession(initial: CustomTheme): ThemeSession {
  let history = EMPTY_HISTORY;
  let latest = initial;
  return {
    sync: (theme) => {
      latest = theme;
    },
    change: (patch, key, now) => {
      history = recordChange(history, latest, key, now);
      latest = { ...latest, ...patch };
      return latest;
    },
    seal: () => {
      history = sealHistory(history, latest);
    },
    undo: () => {
      const back = undoChange(history, latest);
      if (!back) return null;
      history = back.history;
      latest = back.theme;
      return latest;
    },
    canUndo: () => history.past.length > 0,
  };
}
