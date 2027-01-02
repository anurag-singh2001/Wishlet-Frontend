import { useEffect, useState } from "react";
import { readCardPart, type CardPart } from "../custom/parts";
import { PREVIEW_PANEL, PREVIEW_PART, readPreviewMessage } from "./preview-messages";

/** Room left above the part that was scrolled to. */
const ABOVE = 30;

function scrollToPart(part: CardPart): void {
  const el = document.querySelector(`[data-part="${part}"]`);
  const top =
    part === "background" || !el ? 0 : el.getBoundingClientRect().top + window.scrollY - ABOVE;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
}

/**
 * The preview page's side of the tweaks panel: scrolls to the asked part and reports taps.
 * Returns true while the panel is there. Register before the page says it is ready.
 */
export function usePreviewPanel(): boolean {
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (window.parent === window) return;
    const onMessage = (event: MessageEvent<unknown>): void => {
      const message = readPreviewMessage(event, window.parent);
      if (message?.type !== PREVIEW_PANEL) return;
      setOn(message.on === true);
      const part = readCardPart(message.show);
      if (message.on !== true) window.scrollTo(0, 0);
      else if (part) scrollToPart(part);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    if (!on) return;
    const onClick = (event: MouseEvent): void => {
      const target = event.target as Element;
      // A link must not take the preview away from the card.
      if (target.closest("a")) event.preventDefault();
      // Buttons are the cover's own: they open the card.
      if (target.closest("a, button")) return;
      const marked = target.closest("[data-part]")?.getAttribute("data-part");
      const part = readCardPart(marked) ?? "background";
      window.parent.postMessage({ type: PREVIEW_PART, part }, window.location.origin);
    };
    // A press must not move the keyboard focus into this hidden frame. The click still comes.
    const keepFocus = (event: MouseEvent): void => event.preventDefault();
    document.addEventListener("mousedown", keepFocus);
    document.addEventListener("click", onClick);
    // The panel's preview scrolls without showing a scrollbar over the card.
    document.documentElement.classList.add("scrollbar-none");
    return () => {
      document.removeEventListener("mousedown", keepFocus);
      document.removeEventListener("click", onClick);
      document.documentElement.classList.remove("scrollbar-none");
    };
  }, [on]);

  return on;
}
