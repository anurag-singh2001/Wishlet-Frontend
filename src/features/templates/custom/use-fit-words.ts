"use client";
import { useCallback, type RefCallback } from "react";
import { shrinkToWidth } from "./word-fit";

/** Below this a word that still does not fit is broken. */
const MIN_PX = 24;

/** Shrinks the text of `el` until its longest word fits, as measured by the browser. */
function fit(el: HTMLElement): void {
  el.style.fontSize = "";
  el.style.overflowWrap = "normal";
  el.style.wordBreak = "normal";
  let size = parseFloat(getComputedStyle(el).fontSize);
  for (let i = 0; i < 4 && el.scrollWidth > el.clientWidth; i++) {
    const next = shrinkToWidth(size, el.clientWidth, el.scrollWidth, MIN_PX);
    if (next >= size) break;
    size = next;
    el.style.fontSize = `${size}px`;
  }
  el.style.overflowWrap = "";
  el.style.wordBreak = "";
}

/**
 * A ref for a heading or name that must not split words. `key` names everything that changes
 * the text or its size; text that already fits is left alone.
 */
export function useFitWords<T extends HTMLElement>(key: string): RefCallback<T> {
  return useCallback(
    (el: T | null) => {
      if (!el) return;
      let width = 0;
      const run = (): void => fit(el);
      const observer = new ResizeObserver(() => {
        if (el.clientWidth === width) return;
        width = el.clientWidth;
        run();
      });
      run();
      observer.observe(el);
      // The real font can arrive after the first measure, and is often wider.
      document.fonts.addEventListener("loadingdone", run);
      void document.fonts.ready.then(run);
      return () => {
        observer.disconnect();
        document.fonts.removeEventListener("loadingdone", run);
      };
    },
    // `key` is not read: a new one attaches the ref again, which measures again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );
}
