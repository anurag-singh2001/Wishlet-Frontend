/**
 * Look of a "Make your own" wish (`content.theme`). Plain data with no React, so the card, builder,
 * story image and lists can all share it. Allowed values must match the backend's
 * `custom-theme.schema.ts`.
 */
export const CUSTOM_OCCASION = "custom";
export const CUSTOM_TEMPLATE = "custom-canvas";

export const OCCASION_NAME_MAX = 30;
export const TITLE_MAX = 40;

export const PALETTE_IDS = [
  "sunset",
  "rose",
  "midnight",
  "forest",
  "sky",
  "lavender",
  "gold",
  "stone",
] as const;
export const EFFECT_IDS = ["confetti", "petals", "hearts", "sparkles", "snow", "none"] as const;
export const FONT_IDS = ["classic", "handwritten", "modern", "fancy"] as const;
export const OPENING_IDS = ["envelope", "tap", "direct"] as const;
export const STICKER_IDS = ["flower", "heart", "balloon", "star", "rings", "trophy"] as const;
export const MOOD_IDS = ["romantic", "party", "elegant", "cute", "calm", "festive"] as const;

export type PaletteId = (typeof PALETTE_IDS)[number];
export type EffectId = (typeof EFFECT_IDS)[number];
export type FontId = (typeof FONT_IDS)[number];
export type OpeningId = (typeof OPENING_IDS)[number];
export type StickerId = (typeof STICKER_IDS)[number];
export type MoodId = (typeof MOOD_IDS)[number];

/** The choices a mood sets in one go. */
export interface ThemeLook {
  palette: PaletteId;
  effect: EffectId;
  font: FontId;
  opening: OpeningId;
  sticker: StickerId;
}

export interface CustomTheme extends ThemeLook {
  occasionName: string;
  title: string;
}

export interface Palette {
  background: string;
  accent: string;
  text: string;
  /** Decoration only, never text: its contrast is too low. */
  soft: string;
}

export const PALETTES: Record<PaletteId, Palette> = {
  sunset: { background: "#FFF1E6", accent: "#C2410C", text: "#4A1D0B", soft: "#F59E6C" },
  rose: { background: "#FFF0F3", accent: "#BE123C", text: "#4C0519", soft: "#FB8CA0" },
  midnight: { background: "#1B1B3A", accent: "#F2C75C", text: "#FFFFFF", soft: "#8E8BE0" },
  forest: { background: "#EAF5EC", accent: "#166534", text: "#12301C", soft: "#7DB98B" },
  sky: { background: "#E8F3FE", accent: "#1D4ED8", text: "#10233F", soft: "#7FB2F0" },
  lavender: { background: "#F3EEFF", accent: "#6D28D9", text: "#2E1065", soft: "#B79CF2" },
  gold: { background: "#14110B", accent: "#E9C46A", text: "#FFF7E0", soft: "#A98B45" },
  stone: { background: "#F1F3F6", accent: "#475569", text: "#1E293B", soft: "#A3AEBD" },
};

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
};

function oneOf<T extends string>(allowed: readonly T[], value: unknown, fallback: T): T {
  return allowed.find((id) => id === value) ?? fallback;
}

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
  return {
    occasionName: safeText(raw.occasionName, OCCASION_NAME_MAX, DEFAULT_THEME.occasionName),
    title: safeText(raw.title, TITLE_MAX, DEFAULT_THEME.title),
    palette: oneOf(PALETTE_IDS, raw.palette, DEFAULT_THEME.palette),
    effect: oneOf(EFFECT_IDS, raw.effect, DEFAULT_THEME.effect),
    font: oneOf(FONT_IDS, raw.font, DEFAULT_THEME.font),
    opening: oneOf(OPENING_IDS, raw.opening, DEFAULT_THEME.opening),
    sticker: oneOf(STICKER_IDS, raw.sticker, DEFAULT_THEME.sticker),
  };
}

/** Palettes with a dark background, for parts that come in a light and a dark version. */
export function isDarkPalette(id: PaletteId): boolean {
  return id === "midnight" || id === "gold";
}

/** Everyday words that read better in lower case mid-sentence; names like Holi keep their capital. */
const COMMON_NAMES = ["farewell", "wedding", "baby shower", "housewarming", "just because"];

/** "A farewell wish for you", or "Rahul's first job: a wish for you" when that would read badly. */
export function wishLine(occasionName: string): string {
  const lower = occasionName.toLowerCase();
  if (lower === DEFAULT_THEME.occasionName.toLowerCase()) return "A special wish for you";
  const name = COMMON_NAMES.includes(lower) ? lower : occasionName;
  // "A विदाई wish" reads badly, so names in other scripts take the colon form too.
  const otherScript = /[^\P{L}\p{Script=Latin}]/u.test(name);
  if (otherScript || /['’]/.test(name) || name.split(/\s+/).length > 2)
    return `${name}: a wish for you`;
  return `${/^[aeiou]/i.test(name) ? "An" : "A"} ${name} wish for you`;
}
