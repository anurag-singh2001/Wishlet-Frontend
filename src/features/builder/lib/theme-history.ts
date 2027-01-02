import type { CustomTheme } from "@/features/templates/custom/theme";

export const HISTORY_MAX = 60;
/** Typing and held arrow keys closer together than this are one step. */
export const GROUP_MS = 900;
/** Keys that start with this are one step however long the drag takes. */
export const DRAG_KEY = "drag:";

export interface ThemeHistory {
  /** The themes to go back to, oldest first. */
  past: CustomTheme[];
  key: string | null;
  at: number;
}

export const EMPTY_HISTORY: ThemeHistory = { past: [], key: null, at: 0 };

/** Order of keys does not matter, and an unset field is the same as a missing one. */
const same = (a: CustomTheme, b: CustomTheme): boolean => {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]) as Set<keyof CustomTheme>;
  return [...keys].every((k) => a[k] === b[k]);
};

/** Call before a change, with the theme as it was. No `key`: always a step of its own. */
export function recordChange(
  history: ThemeHistory,
  before: CustomTheme,
  key: string | null,
  now: number,
): ThemeHistory {
  const grouped =
    key !== null &&
    key === history.key &&
    (key.startsWith(DRAG_KEY) || now - history.at < GROUP_MS);
  const past = grouped ? history.past : [...history.past, before].slice(-HISTORY_MAX);
  return { past, key, at: now };
}

/** Ends a group. A drag that came back to where it began leaves no step. */
export function sealHistory(history: ThemeHistory, current: CustomTheme): ThemeHistory {
  const last = history.past[history.past.length - 1];
  const past = last && same(last, current) ? history.past.slice(0, -1) : history.past;
  return { past, key: null, at: 0 };
}

/** One step back; null when there is none. The occasion never changes. */
export function undoChange(
  history: ThemeHistory,
  current: CustomTheme,
): { history: ThemeHistory; theme: CustomTheme } | null {
  const past = [...history.past];
  let theme = past.pop();
  // A step that changed nothing is passed over.
  while (theme && same(theme, current)) theme = past.pop();
  if (!theme) return null;
  return {
    history: { past, key: null, at: 0 },
    theme: { ...theme, occasionName: current.occasionName },
  };
}
