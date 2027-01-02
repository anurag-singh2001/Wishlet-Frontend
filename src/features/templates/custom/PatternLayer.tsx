import React from "react";
import { patternTile } from "./drawings/patterns";
import { svgDataUri } from "./drawings/svg";
import type { PatternId } from "./theme";

/** The background pattern, behind everything on the card. */
export function PatternLayer({
  pattern,
  colour,
}: {
  pattern: PatternId;
  colour: string;
}): React.JSX.Element | null {
  const tile = patternTile(pattern, colour);
  if (!tile) return null;
  const { size, body } = tile;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">${body}</svg>`;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{ backgroundImage: `url("${svgDataUri(svg)}")` }}
    />
  );
}
