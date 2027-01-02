import React from "react";
import type { PhotoShapeId } from "../custom/theme";

const BORDER = 16;

/** Corners of the paper frame (`outer`) and of the picture inside it. */
function corners(
  shape: PhotoShapeId,
  size: number,
): Record<"outer" | "inner", React.CSSProperties> {
  const round = (radius: number): React.CSSProperties => ({ borderRadius: radius });
  const arch = (top: number, bottom: number): React.CSSProperties => ({
    borderTopLeftRadius: top,
    borderTopRightRadius: top,
    borderBottomLeftRadius: bottom,
    borderBottomRightRadius: bottom,
  });
  switch (shape) {
    case "square":
      return { outer: round(36), inner: round(24) };
    case "circle":
      return { outer: round(size / 2 + BORDER), inner: round(size / 2) };
    case "polaroid":
      return { outer: round(8), inner: round(4) };
    case "arch":
      return { outer: arch(size / 2 + BORDER, 36), inner: arch(size / 2, 24) };
  }
}

export function StoryPhoto({
  src,
  size,
  shape,
  paper,
}: {
  src: string;
  size: number;
  shape: PhotoShapeId;
  paper: string;
}): React.ReactElement {
  const { outer, inner } = corners(shape, size);
  return (
    <div
      style={{
        display: "flex",
        marginTop: 48,
        padding: BORDER,
        // A polaroid has a deep lower border.
        ...(shape === "polaroid" && { paddingBottom: BORDER + 48 }),
        background: paper,
        ...outer,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" width={size} height={size} style={{ objectFit: "cover", ...inner }} />
    </div>
  );
}
