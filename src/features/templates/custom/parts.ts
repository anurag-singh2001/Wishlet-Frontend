/** The parts of a custom card that can be tapped in the builder, or scrolled to. */
export const CARD_PARTS = ["background", "heading", "closing", "photo", "stickers"] as const;
export type CardPart = (typeof CARD_PARTS)[number];

export function readCardPart(value: unknown): CardPart | null {
  return CARD_PARTS.find((part) => part === value) ?? null;
}
