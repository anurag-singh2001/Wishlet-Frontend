import React from "react";
import { stickerShape } from "./drawings/stickers";
import type { StickerId } from "./theme";

interface ThemeStickerProps {
  sticker: StickerId;
  /** Main and second colour, from `themeColours`. */
  accent: string;
  soft: string;
  /** Drawn height in px. */
  height?: number;
}

/** The chosen sticker in the card's own colours. */
export function ThemeSticker({
  sticker,
  accent,
  soft,
  height = 84,
}: ThemeStickerProps): React.JSX.Element {
  const { w, h, body } = stickerShape(sticker, accent, soft);
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={(height * w) / h}
      height={height}
      aria-hidden="true"
      focusable="false"
      // Our own shapes and computed colours only.
      dangerouslySetInnerHTML={{ __html: body }}
    />
  );
}
