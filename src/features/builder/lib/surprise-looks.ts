import type { CustomTheme, ThemeLook } from "@/features/templates/custom/theme";

type Picked = ThemeLook & Pick<CustomTheme, "pattern" | "photoShape" | "stickerPlace">;

type LookOptions = { [K in keyof Picked]: readonly Picked[K][] } & {
  /** Colour wheel range and card, for a colour mixed to suit the set. */
  hues: readonly [number, number];
  dark: boolean;
};

/** Hand-picked sets for "Surprise me": any mix inside one set suits each other. */
export const SURPRISE_LOOKS: readonly LookOptions[] = [
  {
    palette: ["rose", "lavender"],
    effect: ["petals", "hearts"],
    font: ["fancy", "handwritten"],
    opening: ["envelope", "tap"],
    sticker: ["heart", "flower", "rings"],
    pattern: ["plain", "floral"],
    photoShape: ["circle", "arch", "polaroid"],
    stickerPlace: ["one", "three"],
    hues: [310, 359],
    dark: false,
  },
  {
    palette: ["sky", "lavender", "sunset"],
    effect: ["confetti", "hearts"],
    font: ["modern", "handwritten"],
    opening: ["tap", "envelope"],
    sticker: ["balloon", "star", "trophy"],
    pattern: ["dots", "stars", "plain"],
    photoShape: ["square", "circle", "polaroid"],
    stickerPlace: ["one", "three", "corners"],
    hues: [180, 300],
    dark: false,
  },
  {
    palette: ["gold", "midnight"],
    effect: ["sparkles", "snow"],
    font: ["classic", "fancy"],
    opening: ["envelope"],
    sticker: ["star", "rings", "trophy"],
    pattern: ["plain", "stars"],
    photoShape: ["arch", "circle"],
    stickerPlace: ["one", "three"],
    hues: [30, 60],
    dark: true,
  },
  {
    palette: ["sunset", "forest", "rose"],
    effect: ["petals", "sparkles", "none"],
    font: ["handwritten", "classic"],
    opening: ["envelope", "tap", "direct"],
    sticker: ["flower", "heart"],
    pattern: ["plain", "floral"],
    photoShape: ["square", "arch", "circle"],
    stickerPlace: ["one", "corners"],
    hues: [0, 45],
    dark: false,
  },
  {
    palette: ["midnight", "gold"],
    effect: ["confetti", "sparkles"],
    font: ["modern", "classic"],
    opening: ["tap", "envelope"],
    sticker: ["star", "trophy", "balloon"],
    pattern: ["rangoli", "dots", "plain"],
    photoShape: ["arch", "square"],
    stickerPlace: ["one", "three", "corners"],
    hues: [240, 330],
    dark: true,
  },
  {
    palette: ["stone", "sky", "forest"],
    effect: ["snow", "sparkles", "none"],
    font: ["classic", "modern"],
    opening: ["envelope", "direct"],
    sticker: ["star", "flower"],
    pattern: ["plain", "stripes", "dots"],
    photoShape: ["square", "polaroid"],
    stickerPlace: ["one"],
    hues: [150, 230],
    dark: false,
  },
];
