import { themeColours } from "../custom/colours";
import { patternTile } from "../custom/drawings/patterns";
import { svgDataUri } from "../custom/drawings/svg";
import { AMOUNT_SCALE } from "../custom/sizes";
import type { CustomTheme, EffectId } from "../custom/theme";

/** Page width the pattern tiles are drawn for. */
const PAGE_WIDTH = 390;

const COUNT: Record<Exclude<EffectId, "none">, number> = {
  confetti: 46,
  petals: 26,
  hearts: 24,
  sparkles: 30,
  snow: 50,
};

/** Deterministic pseudo-random in [0,1), so every render of a wish looks the same. */
function rand(i: number, k: number): number {
  const x = Math.sin((i + 1) * 12.9898 + (k + 1) * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** One shape centred on 0,0, about `s` px across. */
function shape(effect: EffectId, s: number, color: string): string {
  const paint = `fill="${color}" fill-opacity="0.8"`;
  const scale = (n: number): string => (n / 100).toFixed(3);
  switch (effect) {
    case "petals":
      return `<path transform="scale(${scale(s * 1.4)}) translate(-30 -50)" d="M30 4C60 30 58 70 30 96 2 70 0 30 30 4z" ${paint}/>`;
    case "hearts":
      return `<path transform="scale(${scale(s * 1.3)}) translate(-50 -45)" d="M50 85C10 55 2 35 12 18 22 4 42 6 50 24 58 6 78 4 88 18c10 17 2 37-38 67z" ${paint}/>`;
    case "sparkles":
      return `<path transform="scale(${scale(s * 1.3)}) translate(-50 -50)" d="M50 2C55 35 65 45 98 50 65 55 55 65 50 98 45 65 35 55 2 50 35 45 45 35 50 2z" ${paint}/>`;
    case "snow":
      return `<circle r="${(s * 0.34).toFixed(1)}" ${paint}/>`;
    default:
      return `<rect x="${-s / 2}" y="${-s / 4}" width="${s}" height="${(s * 0.5).toFixed(1)}" rx="3" ${paint}/>`;
  }
}

/** The chosen pattern over the whole image, as large as on a phone screen. */
function patternFill(theme: CustomTheme, colour: string, width: number, height: number): string {
  const tile = patternTile(theme.pattern, colour);
  if (!tile) return "";
  const scale = (Math.min(width, height) / PAGE_WIDTH).toFixed(3);
  return (
    `<defs><pattern id="p" patternUnits="userSpaceOnUse" width="${tile.size}" height="${tile.size}" patternTransform="scale(${scale})">${tile.body}</pattern></defs>` +
    `<rect width="${width}" height="${height}" fill="url(#p)"/>`
  );
}

/**
 * Everything behind the words of an image: the pattern, a soft glow, and still pieces of the
 * chosen effect down the left and right edges.
 */
export function edgeArt(theme: CustomTheme, width: number, height: number): string {
  const { effect } = theme;
  const { accent, soft, dark, pattern } = themeColours(theme);
  const colors = effect === "snow" ? [dark ? "#FFFFFF" : soft] : [accent, soft, soft];
  if (effect === "confetti") colors.push(dark ? "#FFFFFF" : "#F5B700", "#EF6F6C");

  const count = effect === "none" ? 0 : Math.round(COUNT[effect] * AMOUNT_SCALE[theme.amount]);
  const rows = Math.ceil(count / 2);
  const pieces = Array.from({ length: count }, (_, i) => {
    // Left-aligned words start nearer the edge than centred ones.
    const spread = theme.align === "left" && i % 2 === 0 ? 0.03 : 0.09;
    const side = 18 + rand(i, 0) * width * spread;
    const x = i % 2 === 0 ? side : width - side;
    const y = ((Math.floor(i / 2) + 0.2 + rand(i, 3) * 0.6) / rows) * height;
    const size = 24 + rand(i, 1) * 22;
    const turn = effect === "hearts" ? rand(i, 6) * 30 - 15 : rand(i, 6) * 360;
    const spin = effect === "sparkles" || effect === "snow" ? 0 : Math.round(turn);
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${spin})">${shape(effect, size, colors[i % colors.length] ?? accent)}</g>`;
  }).join("");

  const glow =
    `<defs><radialGradient id="g"><stop offset="0" stop-color="${soft}" stop-opacity="${dark ? 0.22 : 0.3}"/>` +
    `<stop offset="1" stop-color="${soft}" stop-opacity="0"/></radialGradient></defs>` +
    `<circle cx="0" cy="0" r="${width * 0.65}" fill="url(#g)"/>` +
    `<circle cx="${width}" cy="${height}" r="${width * 0.65}" fill="url(#g)"/>`;

  return svgDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${patternFill(theme, pattern, width, height)}${glow}${pieces}</svg>`,
  );
}
