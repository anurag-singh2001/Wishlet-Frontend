import { bricolage, caveat, greatVibes, kalam, playfair, yeseva } from "../kit/fonts";
import type { FontId } from "./theme";

/** Kalam comes second everywhere: the main faces have no Devanagari letters. */
const HINDI = "var(--font-kalam)";

/** `--title` is the heading size slider. */
const BASE = "text-[length:calc(40px*var(--title,1))]";
const WIDE = "sm:text-[length:calc(60px*var(--title,1))]";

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
    titleClass: `${BASE} leading-[1.15] ${WIDE}`,
    nameClass: "text-3xl",
  },
  handwritten: {
    family: `var(--font-caveat), ${HINDI}, cursive`,
    weight: 700,
    titleClass:
      "text-[length:calc(52px*var(--title,1))] leading-[1.05] sm:text-[length:calc(72px*var(--title,1))]",
    nameClass: "text-4xl",
  },
  modern: {
    family: `var(--font-bricolage), ${HINDI}, sans-serif`,
    weight: 700,
    titleClass: `${BASE} leading-[1.1] tracking-[-0.02em] ${WIDE}`,
    nameClass: "text-3xl",
  },
  fancy: {
    family: `var(--font-great-vibes), ${HINDI}, cursive`,
    weight: 400,
    titleClass:
      "text-[length:calc(54px*var(--title,1))] leading-[1.15] sm:text-[length:calc(72px*var(--title,1))]",
    nameClass: "text-[42px] leading-tight",
  },
  bold: {
    family: `var(--font-yeseva), ${HINDI}, serif`,
    weight: 400,
    titleClass: `${BASE} leading-[1.15] ${WIDE}`,
    nameClass: "text-3xl",
  },
  friendly: {
    family: `${HINDI}, cursive`,
    weight: 700,
    titleClass: `${BASE} leading-[1.2] ${WIDE}`,
    nameClass: "text-3xl",
  },
};

export const CARD_FONT_VARIABLES = [playfair, caveat, bricolage, greatVibes, yeseva, kalam]
  .map((f) => f.variable)
  .join(" ");
