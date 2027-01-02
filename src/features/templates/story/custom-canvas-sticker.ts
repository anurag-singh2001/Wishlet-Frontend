import { stickerShape } from "../custom/drawings/stickers";
import { svgDataUri } from "../custom/drawings/svg";
import type { StickerId } from "../custom/theme";

/** The chosen sticker as an image, `height` px tall. */
export function stickerImage(
  sticker: StickerId,
  { accent, soft }: { accent: string; soft: string },
  height: number,
): { src: string; width: number; height: number } {
  const { w, h, body } = stickerShape(sticker, accent, soft);
  const width = Math.round((height * w) / h);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
  return { src: svgDataUri(svg), width, height };
}
