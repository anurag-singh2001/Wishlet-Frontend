import type { PatternId } from "../theme";

/**
 * The one drawing of each background pattern: a square tile in one solid colour (already
 * blended with the background, so shapes that overlap never get darker).
 */
export interface PatternTile {
  size: number;
  body: string;
}

const STAR = "M50 5l13 30 32 3-24 22 7 32-28-17-28 17 7-32L5 38l32-3z";

const turns = (count: number): number[] =>
  Array.from({ length: count }, (_, i) => i * (360 / count));

const TILES: Record<Exclude<PatternId, "plain">, [number, (c: string) => string]> = {
  dots: [
    36,
    (c) => `<circle cx="9" cy="9" r="4" fill="${c}"/><circle cx="27" cy="27" r="4" fill="${c}"/>`,
  ],
  stripes: [36, (c) => `<path d="M0 0h18v36H0z" fill="${c}"/>`],
  floral: [
    72,
    (c) =>
      [
        [18, 20],
        [54, 56],
      ]
        .flatMap(([x, y]) =>
          turns(5).map(
            (r) =>
              `<ellipse cx="${x}" cy="${y - 9}" rx="4.5" ry="8" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`,
          ),
        )
        .join(""),
  ],
  stars: [
    64,
    (c) =>
      `<path transform="translate(4 4) scale(0.22)" d="${STAR}" fill="${c}"/>` +
      `<path transform="translate(36 34) scale(0.17)" d="${STAR}" fill="${c}"/>`,
  ],
  rangoli: [
    130,
    (c) =>
      `<g fill="none" stroke="${c}" stroke-width="3"><circle cx="65" cy="65" r="8"/>` +
      turns(8)
        .map(
          (r) =>
            `<path transform="rotate(${r} 65 65)" d="M65 53c-13-13-9-27 0-37 9 10 13 24 0 37z"/>`,
        )
        .join("") +
      `<circle cx="65" cy="65" r="58" stroke-dasharray="1 9" stroke-linecap="round"/></g>`,
  ],
};

export function patternTile(id: PatternId, colour: string): PatternTile | null {
  if (id === "plain") return null;
  const [size, draw] = TILES[id];
  return { size, body: draw(colour) };
}
