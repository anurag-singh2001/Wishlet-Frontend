import type { FontId } from "../custom/theme";

/** Script faces are drawn small, so they get larger sizes. */
const SCALE: Record<FontId, number> = { classic: 1, handwritten: 1.22, modern: 1, fancy: 1.18 };

export function titleSize(title: string, font: FontId): number {
  const length = [...title].length;
  const base = length <= 14 ? 108 : length <= 26 ? 88 : 72;
  return Math.round(base * SCALE[font]);
}

export function nameSize(name: string, font: FontId): number {
  const length = [...name].length;
  const base = length <= 16 ? 64 : 52;
  return Math.round(base * SCALE[font]);
}

/** About how many characters fit on one line of the message. */
const LINE_CHARS = 36;

/** Lines the message takes up, counting both its own line breaks and wrapping. */
function lineCount(text: string): number {
  return text
    .split("\n")
    .reduce((sum, line) => sum + Math.max(1, Math.ceil([...line].length / LINE_CHARS)), 0);
}

/** Cuts long messages (less with a photo) and drops line breaks when they need too much room. */
export function cardMessage(message: string, hasPhoto: boolean): string {
  const max = hasPhoto ? 200 : 360;
  const chars = [...message.trim()];
  const text = chars.length > max ? `${chars.slice(0, max - 1).join("")}…` : chars.join("");
  return lineCount(text) > (hasPhoto ? 6 : 11) ? text.replace(/\s*\n\s*/g, " ") : text;
}
