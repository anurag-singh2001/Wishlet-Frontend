import { toSafeTheme } from "@/features/templates/custom/theme";
import type { BuilderTheme } from "../types";
import { currentMood, STARTER_TITLES, startLook } from "./custom-wish";

const OWN_ONLY = ["hue", "strength", "dark"] as const;
const PLAIN = [
  "palette",
  "font",
  "titleSize",
  "align",
  "pattern",
  "photoShape",
  "sticker",
  "stickerSize",
  "stickerPlace",
  "effect",
  "amount",
  "opening",
] as const;

/**
 * For counting: the NAMES of the choices that differ from the look the wish started with. Only names
 * from the contract's `LOOK_NAMES`, never a value or anything typed.
 */
export function changedChoices(theme: BuilderTheme): string[] {
  const now = toSafeTheme(theme);
  const applied = startLook({ ...now, baseLook: theme.baseLook });
  const start = toSafeTheme({ ...applied, closing: "with-love" });
  const changed: string[] = PLAIN.filter((name) => now[name] !== start[name]);
  if (now.palette === "own") changed.push(...OWN_ONLY.filter((name) => now[name] !== start[name]));
  const mood = currentMood(now);
  if (mood && mood !== currentMood(start)) changed.push("mood");
  if (!STARTER_TITLES.includes(now.title)) changed.push("heading");
  if (now.closing !== start.closing) changed.push("closing");
  return changed;
}
