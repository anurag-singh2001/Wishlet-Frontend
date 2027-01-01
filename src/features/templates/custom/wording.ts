import { DEFAULT_THEME, type ClosingId, type CustomTheme } from "./theme";

/** Everyday words that read better in lower case mid-sentence; names like Holi keep their capital. */
const COMMON_NAMES = ["farewell", "wedding", "baby shower", "housewarming", "just because"];

/** "A farewell wish for you", or "Rahul's first job: a wish for you" when that would read badly. */
export function wishLine(occasionName: string): string {
  const lower = occasionName.toLowerCase();
  if (lower === DEFAULT_THEME.occasionName.toLowerCase()) return "A special wish for you";
  const name = COMMON_NAMES.includes(lower) ? lower : occasionName;
  // "A विदाई wish" reads badly, so names in other scripts take the colon form too.
  const otherScript = /[^\P{L}\p{Script=Latin}]/u.test(name);
  if (otherScript || /['’]/.test(name) || name.split(/\s+/).length > 2)
    return `${name}: a wish for you`;
  return `${/^[aeiou]/i.test(name) ? "An" : "A"} ${name} wish for you`;
}

const CLOSINGS: Record<Exclude<ClosingId, "own">, string> = {
  "with-love": "With love",
  "best-wishes": "Best wishes",
  "good-luck": "Good luck",
  "yours-truly": "Yours truly",
  none: "",
};

/** The line above the sender's name, with its comma; empty when they chose none. */
export function closingLine(theme: Pick<CustomTheme, "closing" | "closingText">): string {
  const words = theme.closing === "own" ? (theme.closingText ?? "") : CLOSINGS[theme.closing];
  // "Go team!" needs no comma after it.
  return !words || /[,.!?;:…।-]$/.test(words) ? words : `${words},`;
}
