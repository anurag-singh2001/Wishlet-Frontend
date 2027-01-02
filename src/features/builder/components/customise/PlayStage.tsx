"use client";
import React, { useEffect, useRef } from "react";
import type { PlayView } from "../../hooks/use-play-view";

const PILL =
  "min-h-11 rounded-full bg-surface px-4 text-sm font-bold text-brand-deep shadow-[0_2px_12px_#17142b40] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

interface PlayStageProps {
  view: PlayView;
  onPlay: () => void;
  /** The framed preview. It stays mounted when the view fills the screen. */
  children: React.ReactNode;
}

/** The phone's preview above the controls, which "Play opening" shows full size. */
export function PlayStage({ view, onPlay, children }: PlayStageProps): React.ReactElement {
  const { full, close } = view;
  const back = useRef<HTMLButtonElement>(null);
  const play = useRef<HTMLButtonElement>(null);
  const wasFull = useRef(false);

  // Listened for on the window, and focus is taken back if the frame gets it all the same.
  useEffect(() => {
    if (!full) return;
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === "Escape") close();
      // "Back to design" is the only control here.
      if (e.key !== "Tab") return;
      e.preventDefault();
      back.current?.focus();
    };
    let timer = 0;
    const onBlur = (): void => {
      timer = window.setTimeout(() => {
        if (document.activeElement?.tagName === "IFRAME") back.current?.focus();
      });
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("blur", onBlur);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("blur", onBlur);
    };
  }, [full, close]);

  useEffect(() => {
    if (full) back.current?.focus();
    else if (wasFull.current) play.current?.focus();
    wasFull.current = full;
  }, [full]);

  return (
    <section
      aria-label="Live preview"
      {...(full && { role: "dialog", "aria-modal": true })}
      className={
        full
          ? "fixed inset-0 z-50 bg-ground lg:hidden"
          : "relative flex-none bg-brand-soft px-5 pt-2 lg:hidden"
      }
    >
      <div
        className={
          full
            ? "h-full w-full"
            : "mx-auto h-[clamp(130px,30dvh,290px)] w-[min(62vw,250px)] overflow-hidden rounded-t-[22px] border-[5px] border-b-0 border-ink [@media(max-height:700px)]:h-[clamp(120px,22dvh,160px)]"
        }
      >
        {children}
      </div>
      {full ? (
        <button
          ref={back}
          type="button"
          onClick={close}
          className={`${PILL} absolute bottom-[max(16px,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 whitespace-nowrap`}
        >
          Back to design
        </button>
      ) : (
        <button
          ref={play}
          type="button"
          onClick={onPlay}
          className={`${PILL} absolute bottom-2 right-3`}
        >
          Play opening
        </button>
      )}
    </section>
  );
}
