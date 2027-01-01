import { STICKER_SCALE, TITLE_SCALE } from "@/features/templates/custom/sizes";
import type { CustomTheme } from "@/features/templates/custom/theme";
import { countLines, fitWords, type Measure } from "@/features/templates/custom/word-fit";
import { stickerRatio } from "@/features/templates/custom/drawings/stickers";
import { titleSize } from "@/features/templates/story/custom-canvas-text";

/** The tallest the words and stickers can be and stay clear of "Made with Wishlet". */
export const OG_ROOM = 500;

export interface OgFit {
  width: number;
  stickerHeight: number;
  titleSize: number;
  nameSize: number;
}

export function ogHeight(
  theme: CustomTheme,
  recipientName: string,
  fit: OgFit,
  measure: Measure,
): number {
  const sticker = theme.stickerPlace === "corners" ? 0 : fit.stickerHeight;
  const title = countLines(theme.title, fit.titleSize, fit.width, measure);
  const name = countLines(`For ${recipientName}`, fit.nameSize, fit.width, measure);
  return sticker + 20 + title * fit.titleSize * 1.2 + 12 + name * fit.nameSize * 1.3;
}

/** Sizes for the 1200x630 link image: whole words, and everything inside the picture. */
export function fitOg(theme: CustomTheme, recipientName: string, measure: Measure): OgFit {
  const sticker = Math.round(120 * STICKER_SCALE[theme.stickerSize]);
  // Corner stickers sit beside the words, so the words get narrower.
  const corner =
    theme.stickerPlace === "corners" ? Math.round(sticker * 0.62 * stickerRatio(theme.sticker)) : 0;
  const width = corner ? Math.min(940, 1200 - 2 * (corner + 44)) : 940;
  const title = Math.round(titleSize(theme.title, theme.font) * 0.8 * TITLE_SCALE[theme.titleSize]);
  const fit: OgFit = {
    width,
    stickerHeight: sticker,
    titleSize: fitWords(theme.title, title, width, 36, measure),
    nameSize: fitWords(`For ${recipientName}`, 48, width, 28, measure),
  };
  const tooTall = (): boolean => ogHeight(theme, recipientName, fit, measure) > OG_ROOM;
  while (tooTall() && fit.titleSize > 60) fit.titleSize -= 4;
  while (tooTall() && fit.stickerHeight > 90) fit.stickerHeight -= 10;
  while (tooTall() && fit.titleSize > 40) fit.titleSize -= 4;
  while (tooTall() && fit.nameSize > 32) fit.nameSize -= 4;
  while (tooTall() && fit.stickerHeight > 60) fit.stickerHeight -= 10;
  return fit;
}
