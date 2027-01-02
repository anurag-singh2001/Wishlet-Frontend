import React from "react";
import { stickerShape } from "./drawings/stickers";
import type { StickerId } from "./theme";

/** The envelope's seal is a circle at 160,128; the sticker fits this box on it. */
const BOX = { x: 160, y: 128, w: 34, h: 28 };

export function SealSticker({
  sticker,
  accent,
  soft,
}: {
  sticker: StickerId;
  accent: string;
  soft: string;
}): React.JSX.Element {
  const { w, h, body } = stickerShape(sticker, accent, soft);
  const height = Math.min(BOX.h, (BOX.w * h) / w);
  const width = (height * w) / h;
  return (
    <svg
      x={BOX.x - width / 2}
      y={BOX.y - height / 2}
      width={width}
      height={height}
      viewBox={`0 0 ${w} ${h}`}
      // Our own shapes and computed colours only.
      dangerouslySetInnerHTML={{ __html: body }}
    />
  );
}
