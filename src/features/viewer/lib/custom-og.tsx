import React from "react";
import { PALETTES, type CustomTheme } from "@/features/templates/custom/theme";
import { edgeArt } from "@/features/templates/story/custom-canvas-art";
import { stickerImage } from "@/features/templates/story/custom-canvas-sticker";
import { titleSize } from "@/features/templates/story/custom-canvas-text";
import { customFamilies } from "@/features/templates/story/fonts";
import type { HindiShaper } from "@/features/templates/story/hindi-shaper";
import { storyText } from "@/features/templates/story/StoryText";

const line: React.CSSProperties = {
  display: "flex",
  justifyContent: "center",
  textAlign: "center",
  width: 940,
  wordBreak: "break-word",
};

/** 1200x630 link preview of a "Make your own" wish, in its own colours. */
export function CustomOgCard({
  theme,
  recipientName,
  hindi,
}: {
  theme: CustomTheme;
  recipientName: string;
  hindi?: HindiShaper;
}): React.ReactElement {
  const { background, accent, text } = PALETTES[theme.palette];
  const { display, body, weight } = customFamilies(theme.font);
  const sticker = stickerImage(theme.sticker, theme.palette, 120);
  const face = { fontFamily: display, fontWeight: weight };
  const family = display.split(",")[0];
  const titleFont = Math.round(titleSize(theme.title, theme.font) * 0.8);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        background,
        color: text,
        fontFamily: body,
        paddingBottom: 60,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={edgeArt(theme.effect, theme.palette, 1200, 630)}
        alt=""
        width={1200}
        height={630}
        style={{ position: "absolute", top: 0, left: 0 }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={sticker.src} alt="" width={sticker.width} height={sticker.height} />
      <div
        style={{
          ...line,
          ...face,
          color: accent,
          fontSize: titleFont,
          lineHeight: 1.2,
          marginTop: 20,
        }}
      >
        {storyText(theme.title, hindi, {
          family,
          weight,
          size: titleFont,
          lineHeight: 1.2,
          color: accent,
          maxWidth: 940,
        })}
      </div>
      <div style={{ ...line, ...face, fontSize: 48, lineHeight: 1.3, marginTop: 12 }}>
        {storyText(`For ${recipientName}`, hindi, {
          family,
          weight,
          size: 48,
          lineHeight: 1.3,
          color: text,
          maxWidth: 940,
        })}
      </div>
      <div
        style={{ position: "absolute", bottom: 32, display: "flex", fontSize: 28, fontWeight: 700 }}
      >
        Made with Wishlet
      </div>
    </div>
  );
}
