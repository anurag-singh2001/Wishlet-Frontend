import type { Level } from "./theme";

/** What each slider step multiplies by; step 3 is the look without the slider. */
export const TITLE_SCALE: Record<Level, number> = { 1: 0.75, 2: 0.87, 3: 1, 4: 1.17, 5: 1.35 };
export const STICKER_SCALE: Record<Level, number> = {
  1: 52 / 84,
  2: 68 / 84,
  3: 1,
  4: 108 / 84,
  5: 132 / 84,
};
export const AMOUNT_SCALE: Record<Level, number> = { 1: 0.4, 2: 0.65, 3: 1, 4: 1.4, 5: 1.8 };
