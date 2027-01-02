import type { CardPart } from "@/features/templates/custom/parts";

export const TABS = ["Look", "Colour", "Text", "Card", "Stickers", "Motion"] as const;
export type Tab = (typeof TABS)[number];

/** Where the preview scrolls to when a tab is opened. */
export const TAB_PART: Record<Tab, CardPart> = {
  Look: "background",
  Colour: "background",
  Text: "heading",
  Card: "photo",
  Stickers: "stickers",
  Motion: "background",
};

/** The tab that edits a tapped part. */
export const PART_TAB: Record<CardPart, Tab> = {
  background: "Colour",
  heading: "Text",
  closing: "Text",
  photo: "Card",
  stickers: "Stickers",
};

/** The tab an arrow, Home or End key moves to; null for any other key. */
export function tabForKey(current: Tab, key: string): Tab | null {
  const at = TABS.indexOf(current);
  if (key === "ArrowRight") return TABS[(at + 1) % TABS.length];
  if (key === "ArrowLeft") return TABS[(at + TABS.length - 1) % TABS.length];
  if (key === "Home") return TABS[0];
  if (key === "End") return TABS[TABS.length - 1];
  return null;
}
