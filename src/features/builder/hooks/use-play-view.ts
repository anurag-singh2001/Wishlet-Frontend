import { useCallback, useEffect, useRef, useState } from "react";

/** Marks the history entry of the full-size view, beside what the steps keep there. */
const PLAY_KEY = "wishletPlay";
/** From this width the preview beside the controls is already large. */
const WIDE = "(min-width: 1024px)";

const onPlayEntry = (): boolean =>
  Boolean((window.history.state as Record<string, unknown> | null)?.[PLAY_KEY]);

export interface PlayView {
  /** The preview fills the screen. */
  full: boolean;
  /** Opens the full-size view on a small screen. */
  open: () => void;
  close: () => void;
}

/** The full-size view is a history entry, so the browser's and the phone's Back close it. */
export function usePlayView(): PlayView {
  const [full, setFull] = useState(false);
  const closing = useRef(false);
  const checked = useRef(false);

  useEffect(() => {
    // A refresh during the view leaves its entry behind.
    if (!checked.current && onPlayEntry()) window.history.back();
    checked.current = true;
    const onPop = (): void => {
      closing.current = false;
      setFull(onPlayEntry());
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const open = useCallback((): void => {
    if (window.matchMedia(WIDE).matches || closing.current || onPlayEntry()) return;
    const state = window.history.state as Record<string, unknown> | null;
    window.history.pushState({ ...state, [PLAY_KEY]: true }, "");
    setFull(true);
  }, []);

  const close = useCallback((): void => {
    if (closing.current) return;
    if (!onPlayEntry()) return setFull(false);
    closing.current = true;
    window.history.back();
  }, []);

  return { full, open, close };
}
