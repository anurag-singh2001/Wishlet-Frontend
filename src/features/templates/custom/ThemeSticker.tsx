import React from "react";
import { Balloon, Flower, Heart, Rings, Star, Trophy } from "../kit/decor";
import { PALETTES, type PaletteId, type StickerId } from "./theme";

interface ThemeStickerProps {
  sticker: StickerId;
  palette: PaletteId;
  /** Drawn height in px. */
  height?: number;
}

/** The chosen sticker in the card's own colours. */
export function ThemeSticker({
  sticker,
  palette,
  height = 84,
}: ThemeStickerProps): React.JSX.Element {
  const { accent, soft } = PALETTES[palette];
  switch (sticker) {
    case "flower":
      return <Flower size={height} colors={[soft, accent]} />;
    case "heart":
      return <Heart size={height / 0.9} color={accent} />;
    case "balloon":
      return <Balloon size={height / 1.67} color={accent} />;
    case "star":
      return <Star size={height} color={accent} />;
    case "rings":
      return <Rings size={height / 0.67} color={accent} />;
    case "trophy":
      return <Trophy size={height} colors={[accent, soft]} />;
  }
}
