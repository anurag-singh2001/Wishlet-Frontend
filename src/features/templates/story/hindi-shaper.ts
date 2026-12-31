import { hasDevanagari } from "./devanagari";
import { KALAM, type StoryFontWeight } from "./fonts";
import type { OgFont } from "./load-fonts";

/** Hindi letters drawn as one SVG path group, in pixels, with the baseline at y = 0. */
export interface ShapedRun {
  svg: string;
  width: number;
}

export interface HindiShaper {
  shape: (text: string, fontSize: number, weight: StoryFontWeight) => ShapedRun;
  /** Where the renderer puts the baseline of `family`, from the top of a line of text. */
  baseline: (family: string, fontSize: number, lineHeight: number) => number;
}

/** Vertical metrics as the renderer reads them, from the font's `head` and `hhea` tables. */
function verticalMetrics(data: ArrayBuffer): { ascent: number; descent: number } {
  const view = new DataView(data);
  const tables = new Map<string, number>();
  for (let i = 0; i < view.getUint16(4); i++) {
    const at = 12 + i * 16;
    const tag = String.fromCharCode(...new Uint8Array(data, at, 4));
    tables.set(tag, view.getUint32(at + 8));
  }
  const head = tables.get("head");
  const hhea = tables.get("hhea");
  if (head === undefined || hhea === undefined) throw new Error("Font has no metrics");
  const upem = view.getUint16(head + 18);
  return { ascent: view.getInt16(hhea + 4) / upem, descent: -view.getInt16(hhea + 6) / upem };
}

/** The shaper when any of the texts has Hindi letters. Without one they are drawn unjoined. */
export async function loadHindiShaper(
  fonts: OgFont[],
  ...texts: string[]
): Promise<HindiShaper | undefined> {
  if (!texts.some(hasDevanagari)) return undefined;
  try {
    return await createHindiShaper(fonts);
  } catch (error) {
    console.error("Failed to load Hindi shaping:", error);
    return undefined;
  }
}

/**
 * The image renderer places Hindi letters one by one and cannot join them, so HarfBuzz shapes
 * them here.
 */
async function createHindiShaper(fonts: OgFont[]): Promise<HindiShaper> {
  const hb = await import("harfbuzzjs");
  const kalam = fonts.filter((f) => f.name === KALAM);
  if (kalam.length === 0) throw new Error("The Hindi font did not load");
  const faces = kalam.map(({ data, weight }) => {
    const face = new hb.Face(new hb.Blob(data));
    return { weight, upem: face.upem, font: new hb.Font(face) };
  });

  return {
    shape: (text, fontSize, weight) => {
      const { font, upem } = faces.find((f) => f.weight === weight) ?? faces[0];
      const buffer = new hb.Buffer();
      buffer.addText(text);
      buffer.guessSegmentProperties();
      hb.shape(font, buffer);
      const positions = buffer.getGlyphPositions();
      let x = 0;
      const paths = buffer.getGlyphInfos().map((glyph, i) => {
        const { xAdvance, xOffset, yOffset } = positions[i];
        const at = `translate(${x + xOffset} ${yOffset})`;
        x += xAdvance;
        return `<path transform="${at}" d="${font.glyphToPath(glyph.codepoint)}"/>`;
      });
      const scale = fontSize / upem;
      return {
        svg: `<g transform="scale(${scale} ${-scale})">${paths.join("")}</g>`,
        width: x * scale,
      };
    },
    baseline: (family, fontSize, lineHeight) => {
      const data = (fonts.find((f) => f.name === family) ?? kalam[0]).data;
      const { ascent, descent } = verticalMetrics(data);
      return fontSize * (ascent + (lineHeight - ascent - descent) / 2);
    },
  };
}
