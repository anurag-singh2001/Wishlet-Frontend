import React from "react";
import { CARD_FONTS } from "@/features/templates/custom/card-fonts";
import { themeColours, type ColourChoice } from "@/features/templates/custom/colours";
import { patternTile } from "@/features/templates/custom/drawings/patterns";
import { svgDataUri } from "@/features/templates/custom/drawings/svg";
import {
  DEFAULT_THEME,
  type FontId,
  type PaletteId,
  type PatternId,
  type PhotoShapeId,
} from "@/features/templates/custom/theme";

const BOX = "flex h-11 w-full items-center justify-center overflow-hidden rounded-[10px]";

/** A little card in a ready set's own colours: two dots, or "Aa" in a font. */
export function Swatch({ palette, font }: { palette: PaletteId; font?: FontId }) {
  const { background, accent, soft } = themeColours({ ...DEFAULT_THEME, palette });
  const face = font && CARD_FONTS[font];
  return (
    <span
      aria-hidden="true"
      className={`${BOX} ring-1 ring-black/10`}
      style={{ background, color: accent }}
    >
      {face ? (
        <span
          className="text-[22px] leading-none"
          style={{ fontFamily: face.family, fontWeight: face.weight }}
        >
          Aa
        </span>
      ) : (
        <svg viewBox="0 0 40 24" height="24" width="40">
          <circle cx="13" cy="12" r="8" fill={accent} />
          <circle cx="28" cy="12" r="8" fill={soft} />
        </svg>
      )}
    </span>
  );
}

export function PatternSwatch({ pattern, colour }: { pattern: PatternId; colour: ColourChoice }) {
  const colours = themeColours({ ...colour, pattern });
  const tile = patternTile(pattern, colours.pattern);
  const svg =
    tile &&
    `<svg xmlns="http://www.w3.org/2000/svg" width="${tile.size}" height="${tile.size}">${tile.body}</svg>`;
  return (
    <span
      aria-hidden="true"
      className={`${BOX} ring-1 ring-black/10`}
      style={{
        backgroundColor: colours.background,
        backgroundImage: svg ? `url("${svgDataUri(svg)}")` : undefined,
      }}
    />
  );
}

const SHAPES: Record<PhotoShapeId, React.ReactElement> = {
  square: <rect x="4" y="4" width="32" height="32" rx="6" />,
  circle: <circle cx="20" cy="20" r="17" />,
  polaroid: <path d="M5 2h30v36H5zm4 4v22h22V6z" fillRule="evenodd" />,
  arch: <path d="M6 38V18a14 14 0 0 1 28 0v20z" />,
};

export function ShapeIcon({ shape }: { shape: PhotoShapeId }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" className="h-9 w-9 fill-brand">
      {SHAPES[shape]}
    </svg>
  );
}
