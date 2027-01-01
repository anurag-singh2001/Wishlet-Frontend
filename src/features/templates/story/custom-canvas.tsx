import React from "react";
import { isDarkPalette, PALETTES, toSafeTheme } from "../custom/theme";
import { edgeArt } from "./custom-canvas-art";
import { stickerImage } from "./custom-canvas-sticker";
import { cardMessage, nameSize, titleSize } from "./custom-canvas-text";
import { customFamilies } from "./fonts";
import { stage } from "./reveal";
import { storyText } from "./StoryText";
import type { StoryCardProps } from "./types";

const centred: React.CSSProperties = {
  display: "flex",
  justifyContent: "center",
  textAlign: "center",
  width: 820,
  wordBreak: "break-word",
};

/** Static 1080x1920 "Make your own" card. Flexbox + inline styles only (Satori). */
export function CustomCanvasStory({
  recipientName,
  senderName,
  message,
  photo,
  reveal,
  theme: rawTheme,
  hindi,
}: StoryCardProps): React.ReactElement {
  const theme = toSafeTheme(rawTheme);
  const { background, accent, text, soft } = PALETTES[theme.palette];
  const { display, body, weight } = customFamilies(theme.font);
  const sticker = stickerImage(theme.sticker, theme.palette, 150);
  const letter = cardMessage(message, Boolean(photo));
  const photoSize = [...theme.title].length > 26 ? 390 : 450;
  const face = { fontFamily: display, fontWeight: weight };
  const family = display.split(",")[0];
  const nameFont = nameSize(recipientName, theme.font);
  const titleFont = titleSize(theme.title, theme.font);
  const letterFont = theme.font === "handwritten" ? 50 : 40;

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
        padding: "80px 130px 170px",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={edgeArt(theme.effect, theme.palette, 1080, 1920)}
        alt=""
        width={1080}
        height={1920}
        style={{ position: "absolute", top: 0, left: 0 }}
      />
      <div style={{ display: "flex", marginBottom: 36, ...stage(reveal, 1) }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={sticker.src} alt="" width={sticker.width} height={sticker.height} />
      </div>
      <div
        style={{
          ...centred,
          ...face,
          color: accent,
          fontSize: titleFont,
          lineHeight: 1.2,
          ...stage(reveal, 1),
        }}
      >
        {storyText(theme.title, hindi, {
          family,
          weight,
          size: titleFont,
          lineHeight: 1.2,
          color: accent,
          maxWidth: 820,
        })}
      </div>
      <div
        style={{
          ...centred,
          ...face,
          fontSize: nameFont,
          lineHeight: 1.25,
          marginTop: 24,
          ...stage(reveal, 2),
        }}
      >
        {storyText(recipientName, hindi, {
          family,
          weight,
          size: nameFont,
          lineHeight: 1.25,
          color: text,
          maxWidth: 820,
        })}
      </div>
      {photo && (
        <div
          style={{
            display: "flex",
            marginTop: 48,
            padding: 16,
            borderRadius: 36,
            background: isDarkPalette(theme.palette) ? soft : "#FFFFFF",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo}
            alt=""
            width={photoSize}
            height={photoSize}
            style={{ objectFit: "cover", borderRadius: 24 }}
          />
        </div>
      )}
      {letter && (
        <div
          style={{
            ...centred,
            marginTop: 48,
            fontSize: letterFont,
            lineHeight: 1.45,
            whiteSpace: "pre-wrap",
            ...stage(reveal, 3),
          }}
        >
          {storyText(letter, hindi, {
            family: body.split(",")[0],
            weight: 400,
            size: letterFont,
            lineHeight: 1.45,
            color: text,
            maxWidth: 820,
          })}
        </div>
      )}
      {senderName && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginTop: 48,
            ...stage(reveal, 4),
          }}
        >
          <div style={{ display: "flex", fontSize: theme.font === "handwritten" ? 42 : 32 }}>
            With love,
          </div>
          <div style={{ ...centred, ...face, color: accent, fontSize: 54, lineHeight: 1.3 }}>
            {storyText(senderName, hindi, {
              family,
              weight,
              size: 54,
              lineHeight: 1.3,
              color: accent,
              maxWidth: 820,
            })}
          </div>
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
