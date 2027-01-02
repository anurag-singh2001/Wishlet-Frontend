/**
 * Look of a "Make your own" wish (`content.theme`). Plain data with no React, so the card, builder,
 * story image and lists can all share it. Allowed values must match the backend's
 * `custom-theme.schema.ts`.
 */
export const CUSTOM_OCCASION = "custom";
export const CUSTOM_TEMPLATE = "custom-canvas";

import {
  ALIGN_IDS,
  CLOSING_IDS,
  CLOSING_TEXT_MAX,
  EFFECT_IDS,
  FONT_IDS,
  OCCASION_NAME_MAX,
  OPENING_IDS,
  PALETTE_IDS,
  PATTERN_IDS,
  PHOTO_SHAPE_IDS,
  STICKER_IDS,
  STICKER_PLACE_IDS,
  TITLE_MAX,
  type AlignId,
  type ClosingId,
  type EffectId,
  type FontId,
  type Level,
  type MoodId,
  type OpeningId,
  type PaletteId,
  type PatternId,
  type PhotoShapeId,
  type StickerId,
  type StickerPlaceId,
} from "./theme-ids";

export * from "./theme-ids";

/** The choices a mood sets in one go. */
export interface ThemeLook {
  palette: PaletteId;
  effect: EffectId;
  font: FontId;
  opening: OpeningId;
  sticker: StickerId;
}

/** The choices beyond a mood. Older wishes have none of them and get the defaults. */
export interface ThemeExtras {
  /** Colour wheel degrees, 0 to 359. Like `strength` and `dark`, it counts only with "own". */
  hue: number;
  strength: Level;
  dark: boolean;
  amount: Level;
  titleSize: Level;
  align: AlignId;
  closing: ClosingId;
  /** Only with closing "own". */
  closingText?: string;
  pattern: PatternId;
  photoShape: PhotoShapeId;
  stickerSize: Level;
  stickerPlace: StickerPlaceId;
}

export interface CustomTheme extends ThemeLook, ThemeExtras {
  occasionName: string;
  title: string;
}

const look = (
  palette: PaletteId,
  effect: EffectId,
  font: FontId,
  opening: OpeningId,
  sticker: StickerId,
): ThemeLook => ({ palette, effect, font, opening, sticker });

export const MOODS: Record<MoodId, ThemeLook> = {
  romantic: look("rose", "petals", "fancy", "envelope", "heart"),
  party: look("sky", "confetti", "modern", "tap", "balloon"),
  elegant: look("gold", "sparkles", "classic", "envelope", "star"),
  cute: look("lavender", "hearts", "handwritten", "tap", "heart"),
  calm: look("sunset", "petals", "handwritten", "envelope", "flower"),
  festive: look("midnight", "confetti", "modern", "tap", "star"),
};

export const DEFAULT_THEME: CustomTheme = {
  occasionName: "Special day",
  title: "A special wish",
  ...MOODS.calm,
  hue: 174,
  strength: 4,
  dark: false,
  amount: 3,
  titleSize: 3,
  align: "center",
  closing: "with-love",
  pattern: "plain",
  photoShape: "square",
  stickerSize: 3,
  stickerPlace: "one",
};

function oneOf<T extends string>(allowed: readonly T[], value: unknown, fallback: T): T {
  return allowed.find((id) => id === value) ?? fallback;
}

function whole(value: unknown, min: number, max: number, fallback: number): number {
  const ok = typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
  return ok ? value : fallback;
}

const level = (value: unknown, fallback: Level): Level => whole(value, 1, 5, fallback) as Level;

/** Trims and cuts to `max` (counted like the backend) without splitting an emoji in half. */
function safeText(value: unknown, max: number, fallback: string): string {
  if (typeof value !== "string") return fallback;
  let out = "";
  for (const char of value.trim()) {
    if (out.length + char.length > max) break;
    out += char;
  }
  return out.trim() || fallback;
}

/** Turns anything (a saved wish, URL data, nothing at all) into a complete theme. */
export function toSafeTheme(value: unknown): CustomTheme {
  const raw: Record<string, unknown> =
    typeof value === "object" && value !== null ? { ...value } : {};
  const d = DEFAULT_THEME;
  const closingText = safeText(raw.closingText, CLOSING_TEXT_MAX, "");
  const chosen = oneOf(CLOSING_IDS, raw.closing, d.closing);
  // "Write my own" with nothing written would be refused on saving.
  const closing = chosen === "own" && !closingText ? d.closing : chosen;
  return {
    occasionName: safeText(raw.occasionName, OCCASION_NAME_MAX, d.occasionName),
    title: safeText(raw.title, TITLE_MAX, d.title),
    palette: oneOf(PALETTE_IDS, raw.palette, d.palette),
    effect: oneOf(EFFECT_IDS, raw.effect, d.effect),
    font: oneOf(FONT_IDS, raw.font, d.font),
    opening: oneOf(OPENING_IDS, raw.opening, d.opening),
    sticker: oneOf(STICKER_IDS, raw.sticker, d.sticker),
    hue: whole(raw.hue, 0, 359, d.hue),
    strength: level(raw.strength, d.strength),
    dark: typeof raw.dark === "boolean" ? raw.dark : d.dark,
    amount: level(raw.amount, d.amount),
    titleSize: level(raw.titleSize, d.titleSize),
    align: oneOf(ALIGN_IDS, raw.align, d.align),
    closing,
    ...(closing === "own" && { closingText }),
    pattern: oneOf(PATTERN_IDS, raw.pattern, d.pattern),
    photoShape: oneOf(PHOTO_SHAPE_IDS, raw.photoShape, d.photoShape),
    stickerSize: level(raw.stickerSize, d.stickerSize),
    stickerPlace: oneOf(STICKER_PLACE_IDS, raw.stickerPlace, d.stickerPlace),
  };
}
