import { estimate, type Measure } from "../custom/word-fit";
import type { FontId } from "../custom/theme";
import { hasDevanagari } from "./devanagari";
import { KALAM, type StoryFontWeight } from "./fonts";
import type { OgFont } from "./load-fonts";

/**
 * Real text widths from the loaded fonts (Kalam for Hindi words). Falls back to an estimate
 * when a font is missing.
 */
export async function loadWordMeasure(
  fonts: OgFont[],
  family: string,
  weight: StoryFontWeight,
  font: FontId,
): Promise<Measure> {
  const fallback = estimate(font);
  try {
    const hb = await import("harfbuzzjs");
    const open = (name: string): { upem: number; face: InstanceType<typeof hb.Font> } | null => {
      const own = fonts.filter((f) => f.name === name && f.style === "normal");
      const found = own.find((f) => f.weight === weight) ?? own[0];
      if (!found) return null;
      const face = new hb.Face(new hb.Blob(found.data));
      return { upem: face.upem, face: new hb.Font(face) };
    };
    const main = open(family);
    const hindi = open(KALAM);
    return (text, size) => {
      const use = hasDevanagari(text) ? hindi : main;
      if (!use) return fallback(text, size);
      const buffer = new hb.Buffer();
      buffer.addText(text);
      buffer.guessSegmentProperties();
      hb.shape(use.face, buffer);
      const advance = buffer.getGlyphPositions().reduce((sum, p) => sum + p.xAdvance, 0);
      return (advance * size) / use.upem;
    };
  } catch (error) {
    console.error("Failed to measure the card fonts:", error);
    return fallback;
  }
}
