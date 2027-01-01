import React from "react";
import type { HindiShaper } from "./hindi-shaper";
import { storyText } from "./StoryText";
import type { StoryFontWeight } from "./fonts";

interface StoryBlockProps {
  text: string;
  hindi?: HindiShaper;
  /** Stack of families; the first is the one Hindi is placed against. */
  family: string;
  weight: StoryFontWeight;
  size: number;
  lineHeight: number;
  color: string;
  align: "center" | "left";
  width: number;
  style?: React.CSSProperties;
}

/** One piece of wrapping text on the story card. */
export function StoryBlock({
  text,
  hindi,
  family,
  weight,
  size,
  lineHeight,
  color,
  align,
  width,
  style,
}: StoryBlockProps): React.ReactElement {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: align === "left" ? "flex-start" : "center",
        textAlign: align,
        width,
        wordBreak: "break-word",
        fontFamily: family,
        fontWeight: weight,
        fontSize: size,
        lineHeight,
        color,
        ...style,
      }}
    >
      {storyText(text, hindi, {
        family: family.split(",")[0],
        weight,
        size,
        lineHeight,
        color,
        maxWidth: width,
        align,
      })}
    </div>
  );
}
