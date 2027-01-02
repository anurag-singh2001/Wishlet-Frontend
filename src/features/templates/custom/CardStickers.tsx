import React from "react";
import type { ThemeColours } from "./colours";
import { stickerHeights } from "./drawings/stickers";
import { STICKER_SCALE } from "./sizes";
import type { CustomTheme } from "./theme";
import { ThemeSticker } from "./ThemeSticker";

/** Card width on a small phone less its side padding. */
const ROW_WIDTH = 300;
const GAP = 10;
const CORNERS = [
  "left-3.5 top-3.5",
  "right-3.5 top-3.5",
  "bottom-3.5 left-3.5",
  "bottom-3.5 right-3.5",
];

function heights(theme: CustomTheme): number[] {
  const size = 84 * STICKER_SCALE[theme.stickerSize];
  return stickerHeights(theme.sticker, theme.stickerPlace, size, ROW_WIDTH, GAP);
}

/** Room the card leaves so the corner stickers never sit under words. */
export function cornerPadding(theme: CustomTheme): React.CSSProperties | undefined {
  if (theme.stickerPlace !== "corners") return undefined;
  const [height] = heights(theme);
  return { paddingTop: Math.max(56, height + 44), paddingBottom: Math.max(112, height + 36) };
}

/** The stickers of the opened card: one or three above the heading, or four in the corners. */
export function CardStickers({
  theme,
  colours,
}: {
  theme: CustomTheme;
  colours: ThemeColours;
}): React.JSX.Element {
  const art = heights(theme).map((height, i) => (
    <ThemeSticker
      key={i}
      sticker={theme.sticker}
      accent={colours.accent}
      soft={colours.soft}
      height={height}
    />
  ));
  if (theme.stickerPlace !== "corners") {
    return <div className="flex items-center gap-2.5">{art}</div>;
  }
  return (
    <>
      {art.map((sticker, i) => (
        <span key={i} data-part="stickers" className={`absolute z-10 flex ${CORNERS[i]}`}>
          {sticker}
        </span>
      ))}
    </>
  );
}
