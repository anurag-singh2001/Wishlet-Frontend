import { useEffect, useState } from "react";
import type { CustomTheme } from "@/features/templates/custom/theme";
import { createThemeSession } from "../lib/theme-session";

export interface ThemeEditor {
  theme: CustomTheme;
  /** Changes with the same `key` can share one undo step. */
  change: (patch: Partial<CustomTheme>, key?: string) => void;
  /** A drag or a typing run has ended. */
  seal: () => void;
  undo: () => void;
  canUndo: boolean;
}

/** Undo for the changes made on this visit to the design step. */
export function useThemeHistory(
  theme: CustomTheme,
  onTheme: (theme: CustomTheme) => void,
): ThemeEditor {
  const [session] = useState(() => createThemeSession(theme));
  const [canUndo, setCanUndo] = useState(false);
  useEffect(() => session.sync(theme), [session, theme]);
  return {
    theme,
    change: (patch, key) => {
      onTheme(session.change(patch, key ?? null, Date.now()));
      setCanUndo(session.canUndo());
    },
    seal: () => {
      session.seal();
      setCanUndo(session.canUndo());
    },
    undo: () => {
      const back = session.undo();
      if (back) onTheme(back);
      setCanUndo(session.canUndo());
    },
    canUndo,
  };
}
