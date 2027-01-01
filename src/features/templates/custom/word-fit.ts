/**
 * Keeps words whole: sizes text by its longest word. Pure, shared by the card and the images.
 * Text is handled in whole characters as a reader sees them, so Hindi is never cut mid-letter.
 */
import type { FontId } from "./theme";

/** Width of `text` drawn at `size` px. */
export type Measure = (text: string, size: number) => number;

const segmenter = new Intl.Segmenter();

export function graphemes(text: string): string[] {
  return Array.from(segmenter.segment(text), (part) => part.segment);
}

/** The places a line may break: spaces, and after a hyphen. */
export function words(text: string): string[] {
  return text.split(/\s+|(?<=-)/).filter(Boolean);
}

/** Average width of a character in font sizes, on the wide side. */
export const GLYPH: Record<FontId, number> = {
  classic: 0.56,
  handwritten: 0.43,
  modern: 0.58,
  fancy: 0.43,
  bold: 0.62,
  friendly: 0.58,
};
/** A Hindi letter with its marks is wider than a Latin one. */
const HINDI_GLYPH = 0.75;
const HINDI = /[\u0900-\u097F]/;

/** For when the fonts cannot be measured. */
export function estimate(font: FontId): Measure {
  return (text, size) =>
    graphemes(text).reduce((sum, g) => sum + (HINDI.test(g) ? HINDI_GLYPH : GLYPH[font]), 0) * size;
}

/** `size` if `needed` px fit in `available`, else smaller, but never under `min`. */
export function shrinkToWidth(
  size: number,
  available: number,
  needed: number,
  min: number,
): number {
  if (needed <= available) return size;
  return Math.max(Math.min(min, size), Math.floor((size * available * 0.98) / needed));
}

/** The size at which the longest word of `text` stays on one line of `width` px. */
export function fitWords(
  text: string,
  size: number,
  width: number,
  min: number,
  measure: Measure,
): number {
  const widest = Math.max(0, ...words(text).map((word) => measure(word, size)));
  return shrinkToWidth(size, width, widest, min);
}

/** Lines `text` takes when it wraps at `width` px. */
export function countLines(text: string, size: number, width: number, measure: Measure): number {
  const space = measure(" ", size);
  return text.split("\n").reduce((total, line) => {
    let lines = 1;
    let used = 0;
    for (const word of words(line)) {
      const w = measure(word, size);
      if (used > 0 && used + space + w > width) {
        lines += 1;
        used = 0;
      }
      used += (used > 0 ? space : 0) + w;
      // A word wider than the line is broken over several.
      while (used > width) {
        lines += 1;
        used -= width;
      }
    }
    return total + lines;
  }, 0);
}

/** The start of `text`, at most `max` code points long, ending on a whole character. */
export function cutText(text: string, max: number): string {
  let out = "";
  let length = 0;
  for (const part of graphemes(text)) {
    length += [...part].length;
    if (length > max) break;
    out += part;
  }
  return out;
}
