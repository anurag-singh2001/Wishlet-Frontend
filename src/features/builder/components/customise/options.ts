import type {
  AlignId,
  ClosingId,
  EffectId,
  FontId,
  MoodId,
  OpeningId,
  PaletteId,
  PatternId,
  PhotoShapeId,
  StickerId,
  StickerPlaceId,
} from "@/features/templates/custom/theme";

/** The words shown for each choice. */
export const MOOD_LABELS: Record<MoodId, string> = {
  romantic: "Romantic",
  party: "Party",
  elegant: "Elegant",
  cute: "Cute",
  calm: "Calm",
  festive: "Festive",
};
export const PALETTE_LABELS: Record<Exclude<PaletteId, "own">, string> = {
  sunset: "Sunset",
  rose: "Rose",
  midnight: "Midnight",
  forest: "Forest",
  sky: "Sky",
  lavender: "Lavender",
  gold: "Gold",
  stone: "Stone",
};
export const FONT_LABELS: Record<FontId, string> = {
  classic: "Classic",
  handwritten: "Handwritten",
  modern: "Modern",
  fancy: "Fancy",
  bold: "Bold",
  friendly: "Friendly",
};
export const ALIGN_LABELS: Record<AlignId, string> = { center: "Centre", left: "Left" };
export const CLOSING_LABELS: Record<ClosingId, string> = {
  "with-love": "With love",
  "best-wishes": "Best wishes",
  "good-luck": "Good luck",
  "yours-truly": "Yours truly",
  none: "None",
  own: "Write my own",
};
export const PATTERN_LABELS: Record<PatternId, string> = {
  plain: "Plain",
  dots: "Dots",
  stripes: "Stripes",
  floral: "Floral",
  stars: "Stars",
  rangoli: "Rangoli",
};
export const SHAPE_LABELS: Record<PhotoShapeId, string> = {
  square: "Square",
  circle: "Circle",
  polaroid: "Polaroid",
  arch: "Arch",
};
export const STICKER_LABELS: Record<StickerId, string> = {
  flower: "Flower",
  heart: "Heart",
  balloon: "Balloon",
  star: "Star",
  rings: "Rings",
  trophy: "Trophy",
  cake: "Cake",
  gift: "Gift",
  cap: "Graduate",
  bottle: "Bottle",
  house: "House",
  diya: "Diya",
  plane: "Plane",
  paw: "Paw",
};
export const PLACE_LABELS: Record<StickerPlaceId, string> = {
  one: "One on top",
  three: "Three in a row",
  corners: "In the corners",
};
export const EFFECT_LABELS: Record<EffectId, string> = {
  confetti: "Confetti",
  petals: "Petals",
  hearts: "Hearts",
  sparkles: "Sparkles",
  snow: "Snow",
  none: "None",
};
export const OPENING_LABELS: Record<OpeningId, string> = {
  envelope: "Envelope",
  tap: "Simple cover",
  direct: "Straight away",
};
