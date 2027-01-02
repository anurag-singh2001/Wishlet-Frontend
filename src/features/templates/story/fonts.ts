/**
 * Google Fonts each story card renders with. The `next/og` renderer can't use the
 * `next/font` faces from `kit/fonts.ts`, so the story route loads these by name
 * (see `load-fonts.ts`). Cards reference them through the family constants below.
 */
import { CUSTOM_TEMPLATE, toSafeTheme, type FontId } from "../custom/theme";

export type StoryFontWeight = 400 | 600 | 700;

export interface StoryFontFamily {
  family: string;
  faces: { weight: StoryFontWeight; italic?: boolean }[];
}

export const PLAYFAIR = "Playfair Display";
export const CAVEAT = "Caveat";
export const GREAT_VIBES = "Great Vibes";
export const BRICOLAGE = "Bricolage Grotesque";
export const SPACE_GROTESK = "Space Grotesk";
export const YESEVA = "Yeseva One";
export const KALAM = "Kalam";

const playfair: StoryFontFamily = {
  family: PLAYFAIR,
  faces: [{ weight: 400 }, { weight: 700 }, { weight: 400, italic: true }],
};
const caveat: StoryFontFamily = { family: CAVEAT, faces: [{ weight: 400 }, { weight: 700 }] };
const greatVibes: StoryFontFamily = { family: GREAT_VIBES, faces: [{ weight: 400 }] };
const bricolage: StoryFontFamily = { family: BRICOLAGE, faces: [{ weight: 400 }, { weight: 700 }] };
const spaceGrotesk: StoryFontFamily = {
  family: SPACE_GROTESK,
  faces: [{ weight: 400 }, { weight: 700 }],
};
const yeseva: StoryFontFamily = { family: YESEVA, faces: [{ weight: 400 }] };
const kalam: StoryFontFamily = { family: KALAM, faces: [{ weight: 400 }, { weight: 700 }] };

// The first family is the card's base font.
const STORY_FONTS: Record<string, StoryFontFamily[]> = {
  "birthday-minimal": [playfair, caveat],
  "birthday-neon": [spaceGrotesk],
  "anniversary-elegant": [playfair, greatVibes],
  "anniversary-cinematic": [playfair],
  "thank-you-simple": [playfair, caveat],
  "thank-you-botanical": [caveat],
  "congratulations-celebration": [bricolage],
  "congratulations-gold": [playfair],
  "sorry-sincere": [playfair, greatVibes],
  "sorry-rain-to-sun": [playfair],
  "diwali-diyas": [playfair, greatVibes],
  "christmas-snowglobe": [kalam, yeseva],
  "newyear-midnight": [playfair, bricolage],
};

/** "Make your own": the chosen face, and a readable body face where the chosen one is a script. */
const CUSTOM_FONTS: Record<FontId, { display: StoryFontFamily; body: StoryFontFamily }> = {
  classic: { display: playfair, body: playfair },
  handwritten: { display: caveat, body: caveat },
  modern: { display: bricolage, body: bricolage },
  fancy: { display: greatVibes, body: playfair },
  bold: { display: yeseva, body: playfair },
  friendly: { display: kalam, body: kalam },
};

/** `fontFamily` stacks for the custom card. Kalam follows for the Devanagari letters. */
export function customFamilies(font: FontId): { display: string; body: string; weight: 400 | 700 } {
  const { display, body } = CUSTOM_FONTS[font];
  return {
    display: `${display.family}, ${KALAM}`,
    body: `${body.family}, ${KALAM}`,
    // These two come in one weight only.
    weight: display === greatVibes || display === yeseva ? 400 : 700,
  };
}

/** Unknown templates get no custom fonts, so `next/og` uses its built-in default. */
export function getStoryFonts(templateId: string, theme?: unknown): StoryFontFamily[] {
  if (templateId === CUSTOM_TEMPLATE) {
    const { display, body } = CUSTOM_FONTS[toSafeTheme(theme).font];
    return [...new Set([display, body, kalam])];
  }
  return STORY_FONTS[templateId] ?? [];
}
