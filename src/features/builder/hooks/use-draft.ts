import { useCallback, useEffect, useRef, useState } from "react";
import type { Draft } from "../lib/draft";
import { shouldSaveDraft } from "../lib/form";
import { writeDraft } from "../lib/draft-storage";
import type { BuilderState, BuilderStep } from "../types";

const DEBOUNCE_MS = 500;

interface DraftOptions {
  state: BuilderState;
  step: BuilderStep;
  owner: string | null;
  /** The `?occasion=` of the address. */
  link: string;
  touched: boolean;
  restored: boolean;
  /** Off once the wish is made. */
  enabled: boolean;
}

/** Saves what is typed on this device, shortly after typing and when the page is hidden. */
export function useDraft(options: DraftOptions): void {
  const { state, step, owner, link, touched, restored, enabled } = options;
  const [opened] = useState({ state, step });
  const saved = useRef(false);
  const pending = useRef<Draft | null>(null);

  const flush = useCallback((): void => {
    if (pending.current) writeDraft(pending.current);
    pending.current = null;
  }, []);

  useEffect(() => {
    const now = { state, step };
    if (!enabled || !shouldSaveDraft({ touched, restored, saved: saved.current, now, opened })) {
      pending.current = null;
      return;
    }
    saved.current = true;
    pending.current = { savedAt: Date.now(), owner, step, link, state };
    const id = setTimeout(flush, DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [state, step, owner, link, touched, restored, enabled, opened, flush]);

  useEffect(() => {
    const onHidden = (): void => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onHidden);
      flush();
    };
  }, [flush]);
}
