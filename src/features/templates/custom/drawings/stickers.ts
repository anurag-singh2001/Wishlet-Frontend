import type { StickerId, StickerPlaceId } from "../theme";

/**
 * The one drawing of each sticker, as SVG markup for the card and the share images. Only
 * colours from `themeColours` go in, never typed text. Use `fill-opacity`, never `opacity`.
 */
export interface StickerShape {
  /** Width and height of the viewBox. */
  w: number;
  h: number;
  body: string;
}

const PETALS = [0, 72, 144, 216, 288];
const STAR = "M50 5l13 30 32 3-24 22 7 32-28-17-28 17 7-32L5 38l32-3z";

const path = (d: string, fill: string): string => `<path d="${d}" fill="${fill}"/>`;
const line = (d: string, stroke: string, width: number): string =>
  `<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="none"/>`;
const rect = (x: number, y: number, w: number, h: number, rx: number, fill: string): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
const oval = (cx: number, cy: number, rx: number, ry: number, fill: string): string =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const shape = (w: number, h: number, ...parts: string[]): StickerShape => ({
  w,
  h,
  body: parts.join(""),
});

/** `a` is the main colour, `s` the second one. */
const STICKERS: Record<StickerId, (a: string, s: string) => StickerShape> = {
  flower: (a, s) =>
    shape(
      100,
      100,
      ...PETALS.map(
        (r) =>
          `<ellipse cx="50" cy="28" rx="15" ry="24" fill="${s}" transform="rotate(${r} 50 50)"/>`,
      ),
      `<circle cx="50" cy="50" r="11" fill="${a}"/>`,
    ),
  heart: (a) =>
    shape(
      100,
      90,
      path("M50 85C10 55 2 35 12 18 22 4 42 6 50 24 58 6 78 4 88 18c10 17 2 37-38 67z", a),
    ),
  balloon: (a) =>
    shape(
      60,
      100,
      oval(30, 34, 26, 32, a),
      `<ellipse cx="20" cy="22" rx="6" ry="10" fill="#fff" fill-opacity="0.35"/>`,
      path("M26 65h8l-4 6z", a),
      line("M30 71c-6 8 6 14 0 28", "#9ca3af", 1.5),
    ),
  star: (a) => shape(100, 100, path(STAR, a)),
  rings: (a) =>
    shape(
      120,
      80,
      `<circle cx="45" cy="42" r="26" stroke="${a}" stroke-width="5" fill="none"/>`,
      `<circle cx="75" cy="42" r="26" stroke="${a}" stroke-width="5" fill="none" stroke-opacity="0.85"/>`,
      path("M60 10l6 7-6 7-6-7z", a),
    ),
  trophy: (a, s) =>
    shape(
      100,
      100,
      path("M28 10h44v30c0 14-10 24-22 24S28 54 28 40z", a),
      line("M28 18H12c0 16 6 24 18 26M72 18h16c0 16-6 24-18 26", a, 5),
      rect(45, 62, 10, 16, 0, s),
      rect(30, 78, 40, 10, 3, s),
    ),
  cake: (a, s) =>
    shape(
      100,
      100,
      path("M47 22h6v22h-6z", s),
      path("M50 4c7 8 6 15 0 16-6-1-7-8 0-16z", a),
      rect(14, 44, 72, 44, 8, a),
      path(
        "M14 52c0-5 3-8 8-8h56c5 0 8 3 8 8v8c-6 8-12 8-18 0-6 8-12 8-18 0-6 8-12 8-18 0-6 8-12 8-18 0z",
        s,
      ),
      path("M6 88h88v6H6z", s),
    ),
  gift: (a, s) =>
    shape(
      100,
      100,
      rect(14, 44, 72, 48, 6, a),
      rect(8, 30, 84, 18, 5, a),
      path("M43 30h14v62H43z", s),
      line("M50 30C30 32 24 8 38 8c8 0 12 14 12 22zM50 30c20 2 26-22 12-22-8 0-12 14-12 22z", s, 6),
    ),
  cap: (a, s) =>
    shape(
      110,
      90,
      path("M28 44v22c14 12 40 12 54 0V44z", s),
      path("M55 12 106 36 55 60 4 36z", a),
      line("M96 41v28", a, 4),
      `<circle cx="96" cy="74" r="6" fill="${a}"/>`,
    ),
  bottle: (a, s) =>
    shape(
      60,
      100,
      path("M22 18c0-18 16-18 16 0z", s),
      rect(14, 17, 32, 11, 4, a),
      rect(9, 30, 42, 66, 13, s),
      path("M9 56h42v27a13 13 0 0 1-13 13H22A13 13 0 0 1 9 83z", a),
    ),
  house: (a, s) =>
    shape(
      100,
      100,
      path("M20 44h60v48H20z", s),
      path("M50 8 95 48H5z", a),
      path("M41 62h18v30H41z", a),
    ),
  diya: (a, s) =>
    shape(
      110,
      90,
      path("M55 4c15 19 13 34 0 37-13-3-15-18 0-37z", s),
      path("M4 46h102c-6 26-26 38-51 38S10 72 4 46z", a),
      `<path d="M18 56h74" stroke="${s}" stroke-width="5" stroke-dasharray="3 9" stroke-linecap="round"/>`,
    ),
  plane: (a, s) =>
    shape(
      100,
      90,
      path("M96 6 4 42l28 12z", a),
      path("M96 6 32 54l4 30 14-20z", s),
      path("M96 6 42 58l32 16z", a),
    ),
  paw: (a) =>
    shape(
      100,
      95,
      oval(18, 44, 10, 14, a),
      oval(38, 20, 10, 15, a),
      oval(62, 20, 10, 15, a),
      oval(82, 44, 10, 14, a),
      path("M50 42c14 0 30 22 28 36-2 13-16 11-28 9-12 2-26 4-28-9-2-14 14-36 28-36z", a),
    ),
};

export function stickerShape(id: StickerId, accent: string, soft: string): StickerShape {
  return STICKERS[id](accent, soft);
}

/** Width over height. */
export function stickerRatio(id: StickerId): number {
  const { w, h } = STICKERS[id]("", "");
  return w / h;
}

/** Sizes of the other stickers next to the chosen size. */
const SIDE = 0.6;
const CORNER = 0.62;

/**
 * Heights to draw for a placing: one, a row of three, or the four corners (all the same).
 * A row wider than `maxWidth` is shrunk to fit.
 */
export function stickerHeights(
  id: StickerId,
  place: StickerPlaceId,
  height: number,
  maxWidth: number,
  gap: number,
): number[] {
  if (place === "corners") return Array<number>(4).fill(Math.round(height * CORNER));
  if (place === "one") return [Math.round(height)];
  const room = (maxWidth - 2 * gap) / ((1 + 2 * SIDE) * stickerRatio(id));
  const middle = Math.min(height, room);
  return [Math.floor(middle * SIDE), Math.floor(middle), Math.floor(middle * SIDE)];
}
