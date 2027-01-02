import { STICKER_SCALE, TITLE_SCALE } from "../custom/sizes";
import type { CustomTheme } from "../custom/theme";
import { cutText, estimate, fitWords, graphemes, GLYPH, type Measure } from "../custom/word-fit";
import { closingLine } from "../custom/wording";
import { cardMessage, nameSize, titleSize } from "./custom-canvas-text";

/** Room for the words, and the story card's fixed sizes. */
export const STORY = { width: 820, height: 1920, sticker: 150 } as const;

const BODY_GLYPH = 0.52;

const MIN = { title: 60, sticker: 105, photo: 300, smallTitle: 48, message: 60 } as const;
/** The smallest size a long word shrinks to; past this it is broken. */
const WORD_MIN = { title: 48, name: 36 } as const;

export interface StoryFit {
  titleSize: number;
  nameSize: number;
  letterSize: number;
  closingSize: number;
  senderSize: number;
  stickerHeight: number;
  photoSize: number;
  message: string;
  padTop: number;
  padBottom: number;
}

export interface StoryWords {
  recipientName: string;
  senderName: string;
  message: string;
  hasPhoto: boolean;
}

function lines(text: string, size: number, glyph: number): number {
  const perLine = Math.max(1, Math.floor(STORY.width / (size * glyph)));
  return text
    .split("\n")
    .reduce((sum, line) => sum + Math.max(1, Math.ceil(graphemes(line).length / perLine)), 0);
}

/** About how tall the card's content is, in px. */
export function storyHeight(theme: CustomTheme, words: StoryWords, fit: StoryFit): number {
  const glyph = GLYPH[theme.font];
  let total = lines(theme.title, fit.titleSize, glyph) * fit.titleSize * 1.2;
  if (theme.stickerPlace !== "corners") total += fit.stickerHeight + 36;
  total += 24 + lines(words.recipientName, fit.nameSize, glyph) * fit.nameSize * 1.25;
  if (words.hasPhoto) {
    total += 48 + fit.photoSize + 32 + (theme.photoShape === "polaroid" ? 48 : 0);
  }
  if (fit.message) {
    total += 48 + lines(fit.message, fit.letterSize, BODY_GLYPH) * fit.letterSize * 1.45;
  }
  if (words.senderName) {
    total += 48 + lines(words.senderName, fit.senderSize, glyph) * fit.senderSize * 1.3;
    if (closingLine(theme)) total += fit.closingSize * 1.4;
  }
  return total;
}

/** Only choices that take more room than the card without them can make it overflow. */
function takesMoreRoom(theme: CustomTheme): boolean {
  return (
    theme.titleSize > 3 ||
    theme.stickerSize > 3 ||
    theme.stickerPlace === "corners" ||
    theme.photoShape === "polaroid" ||
    theme.font === "bold" ||
    theme.font === "friendly"
  );
}

/**
 * Sizes for the story image. A long word shrinks its text so it is not split. When the choices would overflow it, the heading shrinks first,
 * then the sticker and photo, and only then is the message cut.
 */
export function fitStory(
  theme: CustomTheme,
  words: StoryWords,
  measure: Measure = estimate(theme.font),
): StoryFit {
  const sticker = Math.round(STORY.sticker * STICKER_SCALE[theme.stickerSize]);
  const corner = theme.stickerPlace === "corners" ? Math.round(sticker * 0.62) : 0;
  const whole = (text: string, size: number, min: number): number =>
    fitWords(text, size, STORY.width, min, measure);
  const title = Math.round(titleSize(theme.title, theme.font) * TITLE_SCALE[theme.titleSize]);
  const fit: StoryFit = {
    titleSize: whole(theme.title, title, WORD_MIN.title),
    nameSize: whole(words.recipientName, nameSize(words.recipientName, theme.font), WORD_MIN.name),
    senderSize: whole(words.senderName, 54, WORD_MIN.name),
    letterSize: theme.font === "handwritten" ? 50 : 40,
    closingSize: theme.font === "handwritten" ? 42 : 32,
    stickerHeight: sticker,
    photoSize: [...theme.title].length > 26 ? 390 : 450,
    message: cardMessage(words.message, words.hasPhoto),
    padTop: corner ? Math.max(80, corner + 60) : 80,
    padBottom: corner ? Math.max(170, corner + 70) : 170,
  };
  if (!takesMoreRoom(theme)) return fit;

  const room = STORY.height - fit.padTop - fit.padBottom;
  const tooTall = (): boolean => storyHeight(theme, words, fit) > room;
  while (tooTall() && fit.titleSize > MIN.title) fit.titleSize -= 4;
  while (tooTall() && fit.stickerHeight > MIN.sticker) fit.stickerHeight -= 10;
  while (tooTall() && fit.photoSize > MIN.photo) fit.photoSize -= 15;
  while (tooTall() && fit.titleSize > MIN.smallTitle) fit.titleSize -= 4;
  let length = [...fit.message].length;
  while (tooTall() && length > MIN.message) {
    length -= 20;
    fit.message = `${cutText(fit.message, length).trimEnd()}…`;
  }
  return fit;
}
