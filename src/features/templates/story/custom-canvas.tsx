import React from "react";
import { themeColours } from "../custom/colours";
import { toSafeTheme } from "../custom/theme";
import { closingLine } from "../custom/wording";
import { edgeArt } from "./custom-canvas-art";
import { StoryBlock } from "./custom-canvas-blocks";
import { fitStory, STORY } from "./custom-canvas-fit";
import { StoryPhoto } from "./custom-canvas-photo";
import { imageCorners, ImageStickerRow } from "./custom-canvas-stickers";
import { customFamilies } from "./fonts";
import { stage } from "./reveal";
import type { StoryCardProps } from "./types";

/** Static 1080x1920 "Make your own" card. Flexbox + inline styles only (Satori). */
export function CustomCanvasStory({
  recipientName,
  senderName,
  message,
  photo,
  reveal,
  theme: rawTheme,
  hindi,
  measure,
}: StoryCardProps): React.ReactElement {
  const theme = toSafeTheme(rawTheme);
  const colours = themeColours(theme);
  const { background, accent, text, soft, dark } = colours;
  const { display, body, weight } = customFamilies(theme.font);
  const words = { recipientName, senderName, message, hasPhoto: Boolean(photo) };
  const fit = fitStory(theme, words, measure);
  const closing = closingLine(theme);
  const left = theme.align === "left";
  const shared = { hindi, align: theme.align, width: STORY.width };
  const heading = { ...shared, family: display, weight };
  const plain = { ...shared, family: body, weight: 400 as const, color: text };
  const stickers = { theme, colours, height: fit.stickerHeight, maxWidth: STORY.width, inset: 40 };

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
        padding: `${fit.padTop}px 130px ${fit.padBottom}px`,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={edgeArt(theme, 1080, 1920)}
        alt=""
        width={1080}
        height={1920}
        style={{ position: "absolute", top: 0, left: 0 }}
      />
      {theme.stickerPlace === "corners" ? (
        imageCorners(stickers, stage(reveal, 1))
      ) : (
        <div
          style={{
            display: "flex",
            marginBottom: 36,
            ...(left && { alignSelf: "flex-start" }),
            ...stage(reveal, 1),
          }}
        >
          <ImageStickerRow {...stickers} />
        </div>
      )}
      <StoryBlock
        {...heading}
        text={theme.title}
        size={fit.titleSize}
        lineHeight={1.2}
        color={accent}
        style={stage(reveal, 1)}
      />
      <StoryBlock
        {...heading}
        text={recipientName}
        size={fit.nameSize}
        lineHeight={1.25}
        color={text}
        style={{ marginTop: 24, ...stage(reveal, 2) }}
      />
      {photo && (
        <StoryPhoto
          src={photo}
          size={fit.photoSize}
          shape={theme.photoShape}
          paper={dark ? soft : "#FFFFFF"}
        />
      )}
      {fit.message && (
        <StoryBlock
          {...plain}
          text={fit.message}
          size={fit.letterSize}
          lineHeight={1.45}
          style={{ marginTop: 48, whiteSpace: "pre-wrap", ...stage(reveal, 3) }}
        />
      )}
      {senderName && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: left ? "flex-start" : "center",
            ...(left && { width: STORY.width }),
            marginTop: 48,
            ...stage(reveal, 4),
          }}
        >
          {closing && (
            <StoryBlock {...plain} text={closing} size={fit.closingSize} lineHeight={1.3} />
          )}
          <StoryBlock
            {...heading}
            text={senderName}
            size={fit.senderSize}
            lineHeight={1.3}
            color={accent}
          />
        </div>
      )}
      <div
        style={{
          position: "absolute",
          bottom: 90,
          display: "flex",
          fontSize: 32,
          fontWeight: 700,
          color: text,
        }}
      >
        Made with Wishlet
      </div>
    </div>
  );
}
