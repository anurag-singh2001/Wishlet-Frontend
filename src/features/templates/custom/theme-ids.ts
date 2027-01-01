/** Allowed values of `content.theme`; they must match the backend's `custom-theme.schema.ts`. */
export const OCCASION_NAME_MAX = 30;
export const TITLE_MAX = 40;

export const READY_PALETTE_IDS = [
  "sunset",
  "rose",
  "midnight",
  "forest",
  "sky",
  "lavender",
  "gold",
  "stone",
] as const;
export const PALETTE_IDS = [...READY_PALETTE_IDS, "own"] as const;
export const EFFECT_IDS = ["confetti", "petals", "hearts", "sparkles", "snow", "none"] as const;
export const FONT_IDS = ["classic", "handwritten", "modern", "fancy", "bold", "friendly"] as const;
export const OPENING_IDS = ["envelope", "tap", "direct"] as const;
export const STICKER_IDS = [
  "flower",
  "heart",
  "balloon",
  "star",
  "rings",
  "trophy",
  "cake",
  "gift",
  "cap",
  "bottle",
  "house",
  "diya",
  "plane",
  "paw",
] as const;
export const ALIGN_IDS = ["center", "left"] as const;
export const CLOSING_IDS = [
  "with-love",
  "best-wishes",
  "good-luck",
  "yours-truly",
  "none",
  "own",
] as const;
export const PATTERN_IDS = ["plain", "dots", "stripes", "floral", "stars", "rangoli"] as const;
export const PHOTO_SHAPE_IDS = ["square", "circle", "polaroid", "arch"] as const;
export const STICKER_PLACE_IDS = ["one", "three", "corners"] as const;
export const MOOD_IDS = ["romantic", "party", "elegant", "cute", "calm", "festive"] as const;

export const CLOSING_TEXT_MAX = 24;

export type PaletteId = (typeof PALETTE_IDS)[number];
export type ReadyPaletteId = (typeof READY_PALETTE_IDS)[number];
export type AlignId = (typeof ALIGN_IDS)[number];
export type ClosingId = (typeof CLOSING_IDS)[number];
export type PatternId = (typeof PATTERN_IDS)[number];
export type PhotoShapeId = (typeof PHOTO_SHAPE_IDS)[number];
export type StickerPlaceId = (typeof STICKER_PLACE_IDS)[number];
/** A 1 to 5 step on one of the sliders; 3 is the middle. */
export type Level = 1 | 2 | 3 | 4 | 5;
export type EffectId = (typeof EFFECT_IDS)[number];
export type FontId = (typeof FONT_IDS)[number];
export type OpeningId = (typeof OPENING_IDS)[number];
export type StickerId = (typeof STICKER_IDS)[number];
export type MoodId = (typeof MOOD_IDS)[number];
