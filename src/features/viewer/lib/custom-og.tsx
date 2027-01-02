import React from "react";
import { themeColours } from "@/features/templates/custom/colours";
import type { CustomTheme } from "@/features/templates/custom/theme";
import { estimate, type Measure } from "@/features/templates/custom/word-fit";
import { edgeArt } from "@/features/templates/story/custom-canvas-art";
import { imageCorners, ImageStickerRow } from "@/features/templates/story/custom-canvas-stickers";
import { customFamilies } from "@/features/templates/story/fonts";
import type { HindiShaper } from "@/features/templates/story/hindi-shaper";
import { storyText } from "@/features/templates/story/StoryText";
import { fitOg } from "./custom-og-fit";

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
  measure = estimate(theme.font),
}: {
  theme: CustomTheme;
  recipientName: string;
  hindi?: HindiShaper;
  measure?: Measure;
}): React.ReactElement {
  const colours = themeColours(theme);
  const { background, accent, text } = colours;
  const { display, body, weight } = customFamilies(theme.font);
  const corners = theme.stickerPlace === "corners";
  const fit = fitOg(theme, recipientName, measure);
  const { width, stickerHeight: size, titleSize: titleFont, nameSize: nameFont } = fit;
  const left = theme.align === "left";
  const block: React.CSSProperties = {
    ...line,
    width,
    ...(left && { justifyContent: "flex-start", textAlign: "left" }),
  };
  const align = theme.align;
  const stickers = { theme, colours, height: size, maxWidth: width, inset: 24 };
  const face = { fontFamily: display, fontWeight: weight };
  const family = display.split(",")[0];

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
        src={edgeArt(theme, 1200, 630)}
        alt=""
        width={1200}
        height={630}
        style={{ position: "absolute", top: 0, left: 0 }}
      />
      {corners ? (
        imageCorners(stickers)
      ) : (
        <div style={{ display: "flex", ...(left && { width, justifyContent: "flex-start" }) }}>
          <ImageStickerRow {...stickers} />
        </div>
      )}
      <div
        style={{
          ...block,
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
          maxWidth: width,
          align,
        })}
      </div>
      <div style={{ ...block, ...face, fontSize: nameFont, lineHeight: 1.3, marginTop: 12 }}>
        {storyText(`For ${recipientName}`, hindi, {
          family,
          weight,
          size: nameFont,
          lineHeight: 1.3,
          color: text,
          maxWidth: width,
          align,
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
