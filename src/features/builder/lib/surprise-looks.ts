import type { ThemeLook } from "@/features/templates/custom/theme";

type LookOptions = { [K in keyof ThemeLook]: readonly ThemeLook[K][] };

/** Hand-picked sets for "Surprise me": any mix inside one set suits each other. */
export const SURPRISE_LOOKS: readonly LookOptions[] = [
  {
    palette: ["rose", "lavender"],
    effect: ["petals", "hearts"],
    font: ["fancy", "handwritten"],
    opening: ["envelope", "tap"],
    sticker: ["heart", "flower", "rings"],
  },
  {
    palette: ["sky", "lavender", "sunset"],
    effect: ["confetti", "hearts"],
    font: ["modern", "handwritten"],
    opening: ["tap", "envelope"],
    sticker: ["balloon", "star", "trophy"],
  },
  {
    palette: ["gold", "midnight"],
    effect: ["sparkles", "snow"],
    font: ["classic", "fancy"],
    opening: ["envelope"],
    sticker: ["star", "rings", "trophy"],
  },
  {
    palette: ["sunset", "forest", "rose"],
    effect: ["petals", "sparkles", "none"],
    font: ["handwritten", "classic"],
    opening: ["envelope", "tap", "direct"],
    sticker: ["flower", "heart"],
  },
  {
    palette: ["midnight", "gold"],
    effect: ["confetti", "sparkles"],
    font: ["modern", "classic"],
    opening: ["tap", "envelope"],
    sticker: ["star", "trophy", "balloon"],
  },
  {
    palette: ["stone", "sky", "forest"],
    effect: ["snow", "sparkles", "none"],
    font: ["classic", "modern"],
    opening: ["envelope", "direct"],
    sticker: ["star", "flower"],
  },
];
