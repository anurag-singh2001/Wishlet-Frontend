import { ImageResponse } from "next/og";
import React from "react";

export const alt = "Wishlet Preview";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

import { getWish } from "@/lib/api";
import { getOccasionTheme } from "@/features/viewer/lib/occasion-theme";
import { CustomOgCard } from "@/features/viewer/lib/custom-og";
import { CUSTOM_OCCASION, CUSTOM_TEMPLATE, toSafeTheme } from "@/features/templates/custom/theme";
import { customFamilies, getStoryFonts } from "@/features/templates/story/fonts";
import { loadHindiShaper } from "@/features/templates/story/hindi-shaper";
import { loadStoryFonts, storyFontText } from "@/features/templates/story/load-fonts";
import { loadWordMeasure } from "@/features/templates/story/word-measure";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  let occasion = "special";
  let recipientName = "you";
  let customTheme: unknown;

  try {
    {
      const data = await getWish(slug, { next: { revalidate: 60 } });
      occasion = data.occasion || "special";
      recipientName = data.content?.recipientName || "you";
      if (occasion === CUSTOM_OCCASION) customTheme = data.content?.theme ?? {};
    }
  } catch (error) {
    console.error("Failed to fetch wish for OG image:", error);
  }

  if (customTheme !== undefined) {
    const custom = toSafeTheme(customTheme);
    const fonts = await loadStoryFonts(
      getStoryFonts(CUSTOM_TEMPLATE, custom),
      storyFontText(custom.title, recipientName),
    );
    const hindi = await loadHindiShaper(fonts, custom.title, recipientName);
    const { display, weight } = customFamilies(custom.font);
    const family = display.split(",")[0];
    const measure = await loadWordMeasure(fonts, family, weight, custom.font);
    return new ImageResponse(
      <CustomOgCard theme={custom} recipientName={recipientName} hindi={hindi} measure={measure} />,
      { ...size, ...(fonts.length > 0 && { fonts }) },
    );
  }

  const theme = getOccasionTheme(occasion);

  return new ImageResponse(
    <div
      style={{
        background: theme.bg,
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "sans-serif",
        padding: "40px",
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: 100,
          marginBottom: 20,
        }}
      >
        {theme.icon}
      </div>

      <div
        style={{
          display: "flex",
          fontSize: 50,
          color: theme.text,
          fontWeight: "bold",
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          marginBottom: 20,
        }}
      >
        {theme.title}
      </div>

      <div
        style={{
          display: "flex",
          fontSize: 80,
          color: "#1e293b",
          fontWeight: 800,
          textAlign: "center",
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        For {recipientName}
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 40,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 30,
          color: "#94a3b8",
          fontWeight: "bold",
        }}
      >
        Made with Wishlet
      </div>
    </div>,
    {
      ...size,
    },
  );
}
