import React from "react";
import {
  STORY_GLOBE,
  STORY_GLOBE_PHOTO,
  STORY_STARS,
  STORY_TREES,
} from "./christmas-snowglobe-art";
import { KALAM, YESEVA } from "./fonts";
import { stage } from "./reveal";
import type { StoryCardProps } from "./types";

const GLOBE_W = 540;
const GLOBE_H = 660;
const MAX_MESSAGE = 220;
const MAX_LINES = 7;

function Art({
  src,
  w,
  h,
  style,
}: {
  src: string;
  w: number;
  h: number;
  style?: React.CSSProperties;
}): React.ReactElement {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" width={w} height={h} style={{ position: "absolute", ...style }} />;
}

/** Keeps the letter above the trees: trims long text and drops line breaks when there are many. */
function letterText(message: string): string {
  const text = message.length > MAX_MESSAGE ? `${message.slice(0, MAX_MESSAGE - 3)}...` : message;
  return text.split("\n").length > MAX_LINES ? text.replace(/\s*\n\s*/g, " ") : text;
}

/** The name plate fits two short lines. */
function plateText(name: string): string {
  const short = name.length > 26 ? `${name.slice(0, 25)}…` : name;
  return short
    .split(" ")
    .map((word) => (word.length > 14 ? `${word.slice(0, 13)}…` : word))
    .join(" ");
}

/** Static 1080x1920 snow globe card. Flexbox + inline styles only (Satori). */
export function ChristmasSnowglobeStory({
  recipientName,
  senderName,
  message,
  photo,
  reveal,
}: StoryCardProps): React.ReactElement {
  const text = letterText(message);
  const plate = plateText(recipientName);
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        background: "linear-gradient(180deg, #071a1c 0%, #103a3a 55%, #1f5550 100%)",
        color: "#fbf7f0",
        fontFamily: KALAM,
        paddingTop: 120,
        position: "relative",
      }}
    >
      <Art src={STORY_STARS} w={1080} h={800} style={{ top: 0, left: 0 }} />
      <Art src={STORY_TREES} w={1080} h={400} style={{ bottom: 0, left: 0 }} />
      <div style={{ display: "flex", position: "relative", width: GLOBE_W, height: GLOBE_H }}>
        <div
          style={{
            position: "absolute",
            left: 45,
            top: 23,
            width: 450,
            height: 450,
            borderRadius: 225,
            background: "#1b5557",
          }}
        />
        {photo && (
          <Art
            src={photo}
            w={450}
            h={450}
            style={{ left: 45, top: 23, borderRadius: 225, objectFit: "cover" }}
          />
        )}
        <Art
          src={photo ? STORY_GLOBE_PHOTO : STORY_GLOBE}
          w={GLOBE_W}
          h={GLOBE_H}
          style={{ left: 0, top: 0 }}
        />
        <div
          style={{
            position: "absolute",
            left: 156,
            top: 517,
            width: 228,
            height: 72,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: YESEVA,
            fontSize: plate.length > 9 ? 27 : plate.length > 6 ? 34 : 40,
            lineHeight: 1.1,
            textAlign: "center",
            color: "#4a2311",
            ...stage(reveal, 2),
          }}
        >
          {plate}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          fontFamily: YESEVA,
          fontSize: 104,
          lineHeight: 1.08,
          margin: "34px 0 42px",
          ...stage(reveal, 1),
        }}
      >
        <span>Merry</span>
        <span>Christmas</span>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: 880,
          padding: "46px 56px 42px",
          borderRadius: 12,
          background: "#fffbf2",
          color: "#2a2320",
          transform: "rotate(-1deg)",
          ...stage(reveal, 2),
        }}
      >
        <div style={{ display: "flex", fontSize: 48, fontWeight: 700 }}>Dear {recipientName},</div>
        <div
          style={{
            display: "flex",
            marginTop: 14,
            fontSize: text.length > 130 ? 36 : 42,
            lineHeight: 1.45,
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            ...stage(reveal, 3),
          }}
        >
          {text}
        </div>
        {senderName && (
          <div
            style={{ display: "flex", flexDirection: "column", marginTop: 20, ...stage(reveal, 4) }}
          >
            <span style={{ fontSize: 36 }}>With love and cheer,</span>
            <span style={{ fontSize: 48, fontWeight: 700, color: "#b3122e" }}>{senderName}</span>
          </div>
        )}
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 56,
          display: "flex",
          fontSize: 32,
          fontWeight: 700,
          padding: "14px 32px",
          borderRadius: 40,
          background: "rgba(7,26,28,0.85)",
        }}
      >
        Made with Wishlet
      </div>
    </div>
  );
}
