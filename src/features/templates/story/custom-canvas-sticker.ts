import { PALETTES, type PaletteId, type StickerId } from "../custom/theme";

/** SVG as an image source: Satori and resvg draw it in one pass. */
export function svgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Same shapes as `kit/decor`, as plain markup for the image renderer. */
function shapes(
  sticker: StickerId,
  accent: string,
  soft: string,
): { w: number; h: number; body: string } {
  switch (sticker) {
    case "flower": {
      const petals = [0, 72, 144, 216, 288]
        .map(
          (r) =>
            `<ellipse cx="50" cy="28" rx="15" ry="24" fill="${soft}" transform="rotate(${r} 50 50)"/>`,
        )
        .join("");
      return { w: 100, h: 100, body: `${petals}<circle cx="50" cy="50" r="11" fill="${accent}"/>` };
    }
    case "heart":
      return {
        w: 100,
        h: 90,
        body: `<path d="M50 85C10 55 2 35 12 18 22 4 42 6 50 24 58 6 78 4 88 18c10 17 2 37-38 67z" fill="${accent}"/>`,
      };
    case "balloon":
      return {
        w: 60,
        h: 100,
        body:
          `<ellipse cx="30" cy="34" rx="26" ry="32" fill="${accent}"/>` +
          `<ellipse cx="20" cy="22" rx="6" ry="10" fill="#fff" fill-opacity="0.35"/>` +
          `<path d="M26 65h8l-4 6z" fill="${accent}"/>` +
          `<path d="M30 71c-6 8 6 14 0 28" stroke="#9ca3af" stroke-width="1.5" fill="none"/>`,
      };
    case "star":
      return {
        w: 100,
        h: 100,
        body: `<path d="M50 5l13 30 32 3-24 22 7 32-28-17-28 17 7-32L5 38l32-3z" fill="${accent}"/>`,
      };
    case "rings":
      return {
        w: 120,
        h: 80,
        body:
          `<circle cx="45" cy="42" r="26" stroke="${accent}" stroke-width="5" fill="none"/>` +
          `<circle cx="75" cy="42" r="26" stroke="${accent}" stroke-width="5" fill="none" stroke-opacity="0.85"/>` +
          `<path d="M60 10l6 7-6 7-6-7z" fill="${accent}"/>`,
      };
    case "trophy":
      return {
        w: 100,
        h: 100,
        body:
          `<path d="M28 10h44v30c0 14-10 24-22 24S28 54 28 40z" fill="${accent}"/>` +
          `<path d="M28 18H12c0 16 6 24 18 26M72 18h16c0 16-6 24-18 26" stroke="${accent}" stroke-width="5" fill="none"/>` +
          `<rect x="45" y="62" width="10" height="16" fill="${soft}"/>` +
          `<rect x="30" y="78" width="40" height="10" rx="3" fill="${soft}"/>`,
      };
  }
}

/** The chosen sticker in the palette's colours, `height` px tall. */
export function stickerImage(
  sticker: StickerId,
  palette: PaletteId,
  height: number,
): { src: string; width: number; height: number } {
  const { accent, soft } = PALETTES[palette];
  const { w, h, body } = shapes(sticker, accent, soft);
  const width = Math.round((height * w) / h);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
  return { src: svgDataUri(svg), width, height };
}
