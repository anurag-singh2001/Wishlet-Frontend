import { useState } from "react";
import type { PanelLink } from "@/features/templates/components/use-preview-link";
import { PART_TAB, TAB_PART, type Tab } from "../lib/panel-tabs";
import { usePlayView, type PlayView } from "./use-play-view";

export interface Panel {
  tab: Tab;
  openTab: (tab: Tab) => void;
  /** What the panel's previews are told, and what they report. */
  link: PanelLink;
  playView: PlayView;
  /** "Play opening": full size on a phone, in place on a computer. */
  play: () => void;
  /** The heading field should take the focus, to show its error. */
  focusHeading: boolean;
  headingFocused: () => void;
}

interface PanelOptions {
  /** Rises each time Next is pressed with an empty heading. */
  titleMissed: number;
  playOpening: () => void;
}

/** What the panel and the previews beside and above it share. */
export function usePanel({ titleMissed, playOpening }: PanelOptions): Panel {
  const [tab, setTab] = useState<Tab>("Look");
  const [show, setShow] = useState<PanelLink["show"]>({ part: "background", id: 0 });
  const [endId, setEndId] = useState(0);
  const [focusHeading, setFocusHeading] = useState(false);
  const [missed, setMissed] = useState(titleMissed);
  const playView = usePlayView();

  const openTab = (next: Tab): void => {
    setTab(next);
    setShow((prev) => ({ part: TAB_PART[next], id: prev.id + 1 }));
  };

  // Leaving the full-size view, by button or Back, ends the play in the small preview.
  const [wasFull, setWasFull] = useState(playView.full);
  if (wasFull !== playView.full) {
    setWasFull(playView.full);
    if (!playView.full) setEndId((id) => id + 1);
  }

  if (missed !== titleMissed) {
    setMissed(titleMissed);
    setFocusHeading(true);
    openTab("Text");
  }

  return {
    tab,
    openTab,
    link: {
      show,
      endId,
      // A tapped part is already in view, so only the tab changes. The same `id` asks for no
      // scroll now, but a card drawn again comes back to this part.
      onPart: (part) => {
        if (playView.full) return;
        setTab(PART_TAB[part]);
        setShow((prev) => ({ ...prev, part: TAB_PART[PART_TAB[part]] }));
      },
    },
    playView,
    play: () => {
      playView.open();
      playOpening();
    },
    focusHeading,
    headingFocused: () => setFocusHeading(false),
  };
}
