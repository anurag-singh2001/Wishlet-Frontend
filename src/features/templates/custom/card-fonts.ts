import { bricolage, caveat, greatVibes, kalam, playfair } from "../kit/fonts";
import type { FontId } from "./theme";

/** Kalam comes second everywhere: the main faces have no Devanagari letters. */
const HINDI = "var(--font-kalam)";

interface CardFont {
  family: string;
  weight: number;
  /** Heading and name sizes; scripts are drawn small, so they get larger ones. */
  titleClass: string;
  nameClass: string;
}

export const CARD_FONTS: Record<FontId, CardFont> = {
  classic: {
    family: `var(--font-playfair), ${HINDI}, serif`,
    weight: 700,
    titleClass: "text-[40px] leading-[1.15] sm:text-6xl",
    nameClass: "text-3xl",
  },
  handwritten: {
    family: `var(--font-caveat), ${HINDI}, cursive`,
    weight: 700,
    titleClass: "text-[52px] leading-[1.05] sm:text-7xl",
    nameClass: "text-4xl",
  },
  modern: {
    family: `var(--font-bricolage), ${HINDI}, sans-serif`,
    weight: 700,
    titleClass: "text-[40px] leading-[1.1] tracking-[-0.02em] sm:text-6xl",
    nameClass: "text-3xl",
  },
  fancy: {
    family: `var(--font-great-vibes), ${HINDI}, cursive`,
    weight: 400,
    titleClass: "text-[54px] leading-[1.15] sm:text-7xl",
    nameClass: "text-[42px] leading-tight",
  },
};

export const CARD_FONT_VARIABLES = [playfair, caveat, bricolage, greatVibes, kalam]
  .map((f) => f.variable)
  .join(" ");
