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

const MAX_LINES = 6;

/** Cuts long messages (less with a photo) and drops line breaks when there are too many. */
export function cardMessage(message: string, hasPhoto: boolean): string {
  const max = hasPhoto ? 200 : 360;
  const chars = [...message.trim()];
  const text = chars.length > max ? `${chars.slice(0, max - 1).join("")}…` : chars.join("");
  return text.split("\n").length > MAX_LINES ? text.replace(/\s*\n\s*/g, " ") : text;
}
